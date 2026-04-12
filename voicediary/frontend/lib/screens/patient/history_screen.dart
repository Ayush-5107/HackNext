import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import '../../services/api_service.dart';
import '../../main.dart';

class PatientHistoryScreen extends StatefulWidget {
  final bool showAppBar;
  const PatientHistoryScreen({super.key, this.showAppBar = false});

  @override
  State<PatientHistoryScreen> createState() => _PatientHistoryScreenState();
}

class _PatientHistoryScreenState extends State<PatientHistoryScreen> {
  final ApiService _apiService = ApiService();
  List<dynamic>? _recordings;
  bool _isLoading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _fetchHistory();
  }

  Future<void> _fetchHistory() async {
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
          _error = "Please sign in to view your recording history.";
        });
      }
      return;
    }

    try {
      final history = await _apiService.getHistory(patientId);
      if (mounted) {
        setState(() {
          _recordings = history.reversed.toList(); // Newest first
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _isLoading = false;
          _error = 'Backend server unreachable. Please ensure your medical engine is running.';
        });
      }
    }
  }

  Color _getStatusColor(int score) {
    if (score >= 80) return const Color(0xFF006D39); // Deep Green
    if (score >= 60) return const Color(0xFF914D00); // Deep Orange
    return const Color(0xFFBA1A1A); // Red
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final isDark = theme.brightness == Brightness.dark;

    if (_isLoading) {
      return const Scaffold(body: Center(child: CircularProgressIndicator()));
    }

    return Scaffold(
      backgroundColor: colorScheme.surface,
      appBar: widget.showAppBar 
        ? AppBar(
            title: Text('Voice History', style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800)),
          ) 
        : null,
      body: RefreshIndicator(
        onRefresh: _fetchHistory,
        child: Column(
          children: [
            if (_error != null)
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 10, 20, 0),
                child: Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: colorScheme.errorContainer.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: colorScheme.error.withOpacity(0.2)),
                  ),
                  child: Row(
                    children: [
                      Icon(Icons.warning_amber_rounded, size: 20, color: colorScheme.error),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Text(
                          _error!, 
                          style: TextStyle(
                            fontSize: 13, 
                            fontWeight: FontWeight.bold, 
                            color: colorScheme.error
                          )
                        )
                      ),
                    ],
                  ),
                ),
              ),
            Expanded(
              child: _recordings == null || _recordings!.isEmpty
                ? Center(
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(Icons.mic_none_rounded, size: 64, color: colorScheme.outline),
                        const SizedBox(height: 16),
                        Text(
                          'No Records Found', 
                          style: GoogleFonts.manrope(
                            fontWeight: FontWeight.bold,
                            color: colorScheme.onSurface,
                            fontSize: 18
                          )
                        ),
                        const SizedBox(height: 8),
                        Text(
                          'All your voice check-ins will appear here.',
                          style: GoogleFonts.manrope(color: colorScheme.onSurfaceVariant),
                        ),
                      ],
                    )
                  )
                : ListView.separated(
                    padding: const EdgeInsets.fromLTRB(20, 20, 20, 120),
                    itemCount: _recordings!.length,
                    separatorBuilder: (context, index) => const SizedBox(height: 16),
                    itemBuilder: (context, index) {
                      final recording = _recordings![index];
                      final int score = (recording['overall_health_score'] as num).toInt();
                      final color = _getStatusColor(score);
                      final date = DateTime.parse(recording['timestamp']);

                      return Container(
                        decoration: BoxDecoration(
                          color: isDark ? const Color(0xFF1A2228) : Colors.white,
                          borderRadius: BorderRadius.circular(24),
                          boxShadow: [
                            BoxShadow(color: const Color(0xFF2A3439).withOpacity(0.04), blurRadius: 40, offset: const Offset(0, 20)),
                          ],
                          border: Border.all(color: isDark ? const Color(0xFF2A3439) : const Color(0xFFDAE4EB).withOpacity(0.5)),
                        ),
                        child: ListTile(
                          contentPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
                          leading: Container(
                            padding: const EdgeInsets.all(12),
                            decoration: BoxDecoration(
                              color: color.withOpacity(0.1),
                              shape: BoxShape.circle,
                            ),
                            child: Icon(Icons.mic_rounded, color: color, size: 24),
                          ),
                          title: Text(
                            DateFormat('EEEE, MMM dd').format(date),
                            style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800, fontSize: 16),
                          ),
                          subtitle: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const SizedBox(height: 4),
                              Text(
                                DateFormat('hh:mm a').format(date),
                                style: GoogleFonts.manrope(fontSize: 12, color: Colors.grey, fontWeight: FontWeight.bold),
                              ),
                              const SizedBox(height: 4),
                              Row(
                                children: [
                                  Icon(Icons.auto_awesome_rounded, size: 14, color: colorScheme.primary),
                                  const SizedBox(width: 4),
                                  Text(
                                    recording['primary_concern'] ?? 'Stable',
                                    style: GoogleFonts.manrope(fontSize: 12, fontWeight: FontWeight.w700, color: colorScheme.primary),
                                  ),
                                ],
                              ),
                            ],
                          ),
                          trailing: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Text(
                                '$score%',
                                style: GoogleFonts.plusJakartaSans(
                                  fontSize: 20,
                                  fontWeight: FontWeight.w900,
                                  color: color,
                                ),
                              ),
                              Text(
                                'Score',
                                style: GoogleFonts.manrope(fontSize: 10, fontWeight: FontWeight.w800, color: Colors.grey),
                              ),
                            ],
                          ),
                          onTap: () => _showDetails(recording['id']),
                        ),
                      );
                    },
                  ),
            ),
          ],
        ),
      ),
    );
  }

  void _showDetails(int recordId) async {
    final colorScheme = Theme.of(context).colorScheme;
    final isDark = Theme.of(context).brightness == Brightness.dark;
    
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => Container(
        decoration: BoxDecoration(
          color: colorScheme.surface,
          borderRadius: const BorderRadius.vertical(top: Radius.circular(32)),
        ),
        child: FutureBuilder<Map<String, dynamic>>(
          future: _apiService.getRecordDetail(recordId),
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return const SizedBox(height: 400, child: Center(child: CircularProgressIndicator()));
            }
            
            if (snapshot.hasError || !snapshot.hasData) {
              return SizedBox(
                height: 300,
                child: Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(Icons.error_outline_rounded, size: 48, color: colorScheme.error),
                      const SizedBox(height: 16),
                      Text("Could not load detailed diagnostics."),
                    ],
                  ),
                ),
              );
            }

            final data = snapshot.data!;
            final features = data['features'];
            final scores = data['disease_scores'] as List;

            return DraggableScrollableSheet(
              expand: false,
              initialChildSize: 0.8,
              maxChildSize: 0.95,
              builder: (context, scrollController) => SingleChildScrollView(
                controller: scrollController,
                padding: const EdgeInsets.all(24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Center(
                      child: Container(
                        width: 40,
                        height: 4,
                        decoration: BoxDecoration(color: Colors.grey[300], borderRadius: BorderRadius.circular(10)),
                      ),
                    ),
                    const SizedBox(height: 24),
                    Text('Clinical Analysis', style: GoogleFonts.plusJakartaSans(fontSize: 24, fontWeight: FontWeight.w800)),
                    const SizedBox(height: 12),
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: colorScheme.primary.withOpacity(0.05),
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(color: colorScheme.primary.withOpacity(0.1)),
                      ),
                      child: Text(
                        data['summary_message'] ?? '',
                        style: GoogleFonts.manrope(fontSize: 15, height: 1.6, color: isDark ? Colors.white70 : Colors.black87),
                      ),
                    ),
                    const SizedBox(height: 32),
                    Text('Extracted Vocal Metrics', style: GoogleFonts.plusJakartaSans(fontSize: 18, fontWeight: FontWeight.w800)),
                    const SizedBox(height: 16),
                    _buildFeatureCard('Mean Pitch', '${features['mean_pitch_hz'].toStringAsFixed(1)} Hz', Icons.waves_rounded),
                    _buildFeatureCard('Jitter (Perturbation)', '${features['jitter_percent'].toStringAsFixed(2)}%', Icons.graphic_eq_rounded),
                    _buildFeatureCard('Speech Tempo', '${features['speech_rate'].toStringAsFixed(1)} syl/s', Icons.speed_rounded),
                    _buildFeatureCard('Fluency Index', '${(100 - (features['pause_ratio'] * 100)).toStringAsFixed(1)}%', Icons.timer_outlined),
                    const SizedBox(height: 32),
                    Text('Disease Specific Risk Assessments', style: GoogleFonts.plusJakartaSans(fontSize: 18, fontWeight: FontWeight.w800)),
                    const SizedBox(height: 16),
                    ...scores.map((s) => _buildRiskTile(
                      s['disease_name'].toString().toUpperCase(), 
                      (s['risk_score'] as num).toInt(),
                      s['detail_message'] ?? '',
                    )),
                    const SizedBox(height: 40),
                  ],
                ),
              ),
            );
          },
        ),
      ),
    );
  }

  Widget _buildFeatureCard(String label, String value, IconData icon) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF1A2228) : Colors.white,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: isDark ? const Color(0xFF2A3439) : const Color(0xFFDAE4EB).withOpacity(0.5)),
      ),
      child: Row(
        children: [
          Icon(icon, size: 20, color: Theme.of(context).colorScheme.primary),
          const SizedBox(width: 16),
          Text(label, style: GoogleFonts.manrope(fontSize: 14, fontWeight: FontWeight.w600, color: isDark ? Colors.grey[400] : Colors.grey[700])),
          const Spacer(),
          Text(value, style: GoogleFonts.plusJakartaSans(fontSize: 15, fontWeight: FontWeight.w800)),
        ],
      ),
    );
  }

  Widget _buildRiskTile(String name, int score, String detail) {
    final color = _getStatusColor(100 - score);
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF1A2228) : Colors.white,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: isDark ? const Color(0xFF2A3439) : const Color(0xFFDAE4EB).withOpacity(0.5)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(name, style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800, fontSize: 14)),
              Text('$score%', style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w900, color: color, fontSize: 16)),
            ],
          ),
          const SizedBox(height: 8),
          LinearProgressIndicator(
            value: score / 100,
            backgroundColor: color.withOpacity(0.1),
            color: color,
            borderRadius: BorderRadius.circular(10),
            minHeight: 6,
          ),
          const SizedBox(height: 12),
          Text(detail, style: GoogleFonts.manrope(fontSize: 12, color: isDark ? Colors.white60 : Colors.black54, height: 1.4)),
        ],
      ),
    );
  }
}
