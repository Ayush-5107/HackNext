import 'package:flutter/material.dart';
import 'package:fl_chart/fl_chart.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import '../../services/api_service.dart';
import '../../main.dart';

class InsightsScreen extends StatefulWidget {
  const InsightsScreen({super.key});

  @override
  State<InsightsScreen> createState() => _InsightsScreenState();
}

class _InsightsScreenState extends State<InsightsScreen> {
  final ApiService _apiService = ApiService();
  Map<String, dynamic>? _latestFullRecord;
  List<dynamic>? _history;
  bool _isLoading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _fetchData();
  }

  Future<void> _fetchData() async {
    if (!mounted) return;
    setState(() {
      _isLoading = true;
      _error = null;
    });
    
    final patientId = Provider.of<AppAuthProvider>(context, listen: false).userId;
    
    if (patientId == null) {
      if (mounted) {
        setState(() {
          _isLoading = false;
          _error = "Please sign in to view your vocal biomarkers.";
        });
      }
      return;
    }

    try {
      final history = await _apiService.getHistory(patientId);
      if (history.isNotEmpty) {
        final latest = await _apiService.getRecordDetail(history.last['id']);
        if (mounted) {
          setState(() {
            _history = history;
            _latestFullRecord = latest;
            _isLoading = false;
          });
        }
      } else {
        if (mounted) {
          setState(() {
            _history = [];
            _latestFullRecord = null;
            _isLoading = false;
          });
        }
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _isLoading = false;
          _error = 'Backend server unreachable. Insights require a connection to your ML engine.';
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    if (_isLoading) {
      return const Center(child: CircularProgressIndicator());
    }

    if (_error != null && _latestFullRecord == null) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(32.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.analytics_outlined, size: 64, color: colorScheme.outline),
              const SizedBox(height: 16),
              Text(
                _error!,
                textAlign: TextAlign.center,
                style: GoogleFonts.manrope(fontWeight: FontWeight.bold, color: colorScheme.onSurface),
              ),
              const SizedBox(height: 24),
              ElevatedButton(
                onPressed: _fetchData,
                child: const Text("Reconnect to Engine"),
              ),
            ],
          ),
        ),
      );
    }

    return Scaffold(
      backgroundColor: colorScheme.surface,
      body: RefreshIndicator(
        onRefresh: _fetchData,
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.fromLTRB(20, 10, 20, 140),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              if (_latestFullRecord == null)
                _buildEmptyState(context)
              else ...[
                _buildInsightCard(
                  context,
                  'AI Clinical Summary',
                  _latestFullRecord?['summary_message'] ?? 'Analyze your voice to see summary.',
                  Icons.auto_awesome_rounded,
                  colorScheme.primary,
                ),
                const SizedBox(height: 32),
                Text(
                  'Risk Distribution',
                  style: theme.textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800),
                ),
                const SizedBox(height: 16),
                _buildRadarChartCard(context),
                const SizedBox(height: 32),
                Text(
                  'Metric Deep Dive',
                  style: theme.textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800),
                ),
                const SizedBox(height: 16),
                _buildFeatureGrid(context),
                const SizedBox(height: 32),
                _buildAlertBox(context),
              ],
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildEmptyState(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(40),
      child: Column(
        children: [
          Icon(Icons.insights_rounded, size: 80, color: colorScheme.outline.withOpacity(0.5)),
          const SizedBox(height: 24),
          Text(
            'Awaiting Analysis',
            style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800, fontSize: 22),
          ),
          const SizedBox(height: 12),
          Text(
            'Your multi-disease risk profiles and radar charts will be generated as soon as your first recording is processed by the ML pipeline.',
            textAlign: TextAlign.center,
            style: GoogleFonts.manrope(color: colorScheme.onSurfaceVariant),
          ),
          const SizedBox(height: 32),
          ElevatedButton.icon(
            onPressed: () => context.push('/patient/record'),
            icon: const Icon(Icons.mic_rounded),
            label: const Text('Analyze Voice Now'),
          ),
        ],
      ),
    );
  }

  Widget _buildInsightCard(BuildContext context, String title, String text, IconData icon, Color color) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: isDark ? color.withOpacity(0.05) : color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: color.withOpacity(0.2)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(icon, color: color, size: 28),
              const SizedBox(width: 12),
              Text(title, style: GoogleFonts.plusJakartaSans(color: color, fontWeight: FontWeight.w800, fontSize: 18)),
            ],
          ),
          const SizedBox(height: 16),
          Text(text, style: GoogleFonts.manrope(fontSize: 15, height: 1.6, color: isDark ? Colors.white70 : Colors.black87)),
        ],
      ),
    );
  }

  Widget _buildRadarChartCard(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return Container(
      height: 340,
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF1A2228) : Colors.white,
        borderRadius: BorderRadius.circular(24),
        boxShadow: [
          BoxShadow(color: const Color(0xFF2A3439).withOpacity(0.04), blurRadius: 40, offset: const Offset(0, 20)),
        ],
        border: Border.all(color: isDark ? const Color(0xFF2A3439) : const Color(0xFFDAE4EB).withOpacity(0.5)),
      ),
      child: _buildRadarChart(),
    );
  }

  Widget _buildRadarChart() {
    if (_latestFullRecord == null) return const Center(child: Text("No Data"));
    
    final scores = _latestFullRecord!['disease_scores'] as List;
    double getRisk(String name) {
      try {
        final s = scores.firstWhere((element) => element['disease_name'] == name, orElse: () => {'risk_score': 0});
        return (s['risk_score'] as num).toDouble();
      } catch (_) { return 0.0; }
    }

    final isDark = Theme.of(context).brightness == Brightness.dark;

    return RadarChart(
      RadarChartData(
        dataSets: [
          RadarDataSet(
            fillColor: Theme.of(context).colorScheme.primary.withOpacity(0.2),
            borderColor: Theme.of(context).colorScheme.primary,
            entryRadius: 4,
            borderWidth: 2,
            dataEntries: [
              RadarEntry(value: getRisk('depression')),
              RadarEntry(value: getRisk('neurological')),
              RadarEntry(value: getRisk('parkinsons')),
              RadarEntry(value: getRisk('respiratory')),
              RadarEntry(value: getRisk('dementia')),
            ],
          ),
        ],
        radarBackgroundColor: Colors.transparent,
        borderData: FlBorderData(show: false),
        radarBorderData: BorderSide(color: isDark ? Colors.white10 : Colors.grey.withOpacity(0.2), width: 1),
        titlePositionPercentageOffset: 0.2,
        titleTextStyle: GoogleFonts.manrope(color: isDark ? Colors.white60 : Colors.black54, fontSize: 11, fontWeight: FontWeight.bold),
        getTitle: (index, angle) {
          switch (index) {
            case 0: return const RadarChartTitle(text: 'Emotional');
            case 1: return const RadarChartTitle(text: 'Neurological');
            case 2: return const RadarChartTitle(text: 'Motor');
            case 3: return const RadarChartTitle(text: 'Respiratory');
            case 4: return const RadarChartTitle(text: 'Cognitive');
            default: return const RadarChartTitle(text: '');
          }
        },
        tickCount: 5,
        ticksTextStyle: const TextStyle(color: Colors.transparent),
        gridBorderData: BorderSide(color: isDark ? Colors.white10 : Colors.grey.withOpacity(0.1), width: 1),
      ),
    );
  }

  Widget _buildFeatureGrid(BuildContext context) {
    final features = _latestFullRecord?['features'] ?? {};
    return GridView.count(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      crossAxisCount: 2,
      crossAxisSpacing: 16,
      mainAxisSpacing: 16,
      childAspectRatio: 1.5,
      children: [
        _buildFeatureItem('Mean Pitch', '${(features['mean_pitch_hz'] ?? 0).toStringAsFixed(1)} Hz', Icons.waves_rounded),
        _buildFeatureItem('Jitter %', '${(features['jitter_percent'] ?? 0).toStringAsFixed(2)}%', Icons.graphic_eq_rounded),
        _buildFeatureItem('Tempo', '${(features['speech_rate'] ?? 0).toStringAsFixed(1)} syl/s', Icons.speed_rounded),
        _buildFeatureItem('Fluency', '${(100 - (features['pause_ratio'] ?? 0) * 100).toStringAsFixed(1)}%', Icons.auto_stories_rounded),
      ],
    );
  }

  Widget _buildFeatureItem(String label, String value, IconData icon) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF1A2228) : Colors.white,
        borderRadius: BorderRadius.circular(20),
        boxShadow: [
          BoxShadow(color: const Color(0xFF2A3439).withOpacity(0.04), blurRadius: 40, offset: const Offset(0, 20)),
        ],
        border: Border.all(color: isDark ? const Color(0xFF2A3439) : const Color(0xFFDAE4EB).withOpacity(0.5)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, size: 18, color: Theme.of(context).colorScheme.primary),
          const Spacer(),
          Text(label, style: GoogleFonts.manrope(fontSize: 12, color: isDark ? Colors.white60 : Colors.black54, fontWeight: FontWeight.bold)),
          Text(value, style: GoogleFonts.plusJakartaSans(fontSize: 16, fontWeight: FontWeight.w800)),
        ],
      ),
    );
  }

  Widget _buildAlertBox(BuildContext context) {
    if (_latestFullRecord == null) return const SizedBox();
    final primaryConcern = _latestFullRecord!['primary_concern'];
    final bool hasConcern = primaryConcern != 'None' && primaryConcern != null && primaryConcern != 'Stable';

    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: hasConcern ? const Color(0xFFFFF4F2).withOpacity(0.1) : const Color(0xFFF2FAF6).withOpacity(0.1),
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: hasConcern ? const Color(0xFFFFDAD6) : const Color(0xFFD3EADD)),
      ),
      child: Row(
        children: [
          Icon(
            hasConcern ? Icons.warning_amber_rounded : Icons.check_circle_outline_rounded,
            color: hasConcern ? const Color(0xFFBA1A1A) : const Color(0xFF006D39),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Text(
              hasConcern 
                ? 'Clinical Alert: $primaryConcern detected. Review these findings with your supervisor.'
                : 'System Status: All monitored biomarkers are currently within healthy baseline ranges.',
              style: GoogleFonts.manrope(
                fontSize: 14, 
                fontWeight: FontWeight.w600,
                color: hasConcern ? const Color(0xFFBA1A1A) : const Color(0xFF006D39)
              ),
            ),
          ),
        ],
      ),
    );
  }
}
