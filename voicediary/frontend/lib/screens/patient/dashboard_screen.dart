import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:fl_chart/fl_chart.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import '../../services/api_service.dart';
import '../../main.dart';

class PatientDashboard extends StatefulWidget {
  const PatientDashboard({super.key});

  @override
  State<PatientDashboard> createState() => _PatientDashboardState();
}

class _PatientDashboardState extends State<PatientDashboard> {
  final ApiService _apiService = ApiService();
  Map<String, dynamic>? _latestRecord;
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

    final auth = Provider.of<AppAuthProvider>(context, listen: false);
    final patientId = auth.userId;
    
    if (patientId == null) {
      if (mounted) {
        setState(() {
          _isLoading = false;
          _error = "Please sign in to view your real-time health data.";
        });
      }
      return;
    }

    try {
      final history = await _apiService.getHistory(patientId);
      if (mounted) {
        setState(() {
          _history = history;
          _latestRecord = history.isNotEmpty ? history.last : null;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _isLoading = false;
          _error = 'Unable to connect to health server. Please ensure your backend is running.';
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final isDark = theme.brightness == Brightness.dark;

    if (_isLoading) {
      return const Center(child: CircularProgressIndicator());
    }

    if (_error != null && _latestRecord == null) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(32.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.cloud_off_rounded, size: 64, color: colorScheme.outline),
              const SizedBox(height: 16),
              Text(
                _error!,
                textAlign: TextAlign.center,
                style: GoogleFonts.manrope(fontWeight: FontWeight.bold, color: colorScheme.onSurface),
              ),
              const SizedBox(height: 24),
              ElevatedButton(
                onPressed: _fetchData,
                child: const Text("Retry Connection"),
              ),
            ],
          ),
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: _fetchData,
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(20.0, 10.0, 20.0, 140.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _buildHeroSection(context),
            const SizedBox(height: 32),
            Text(
              'Real-time Biomarkers',
              style: theme.textTheme.titleLarge?.copyWith(
                fontWeight: FontWeight.w800,
                color: colorScheme.onSurface,
              ),
            ),
            const SizedBox(height: 16),
            if (_latestRecord == null)
              _buildEmptyBiomarkerState(context)
            else
              _buildBiomarkerBentoGrid(context),
            const SizedBox(height: 32),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Stability Trend',
                  style: theme.textTheme.titleLarge?.copyWith(
                    fontWeight: FontWeight.w800,
                    color: colorScheme.onSurface,
                  ),
                ),
                TextButton(
                  onPressed: () => context.push('/patient/insights'),
                  child: Row(
                    children: [
                      Text('Details', style: GoogleFonts.manrope(fontWeight: FontWeight.bold)),
                      const Icon(Icons.chevron_right_rounded, size: 20),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            _buildTrendChartCard(context),
            const SizedBox(height: 32),
            _buildAppointmentPrompt(context),
          ],
        ),
      ),
    );
  }

  Widget _buildEmptyBiomarkerState(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(32),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF1A2228) : Colors.white,
        borderRadius: BorderRadius.circular(28),
        border: Border.all(color: colorScheme.outline.withOpacity(0.1)),
      ),
      child: Column(
        children: [
          Icon(Icons.mic_none_rounded, size: 48, color: colorScheme.primary.withOpacity(0.5)),
          const SizedBox(height: 16),
          Text(
            'No Analysis Data',
            style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800, fontSize: 18),
          ),
          const SizedBox(height: 8),
          Text(
            'Complete your first real voice check-in to generate biomarkers from your unique voice patterns.',
            textAlign: TextAlign.center,
            style: GoogleFonts.manrope(color: isDark ? Colors.grey[400] : Colors.grey[600]),
          ),
          const SizedBox(height: 24),
          ElevatedButton(
            onPressed: () => context.push('/patient/record'),
            child: const Text('Start Real Analysis'),
          ),
        ],
      ),
    );
  }

  Widget _buildHeroSection(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;
    final score = (_latestRecord?['overall_health_score'] ?? 0) as num;
    final concern = _latestRecord?['primary_concern'] ?? 'Awaiting Data';

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(28),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: [colorScheme.primary, const Color(0xFF004C5D)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(32),
        boxShadow: [
          BoxShadow(
            color: colorScheme.primary.withOpacity(0.3),
            blurRadius: 30,
            offset: const Offset(0, 15),
          ),
        ],
      ),
      child: Stack(
        children: [
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'CLINICAL HEALTH SCORE',
                style: GoogleFonts.plusJakartaSans(
                  fontSize: 11,
                  fontWeight: FontWeight.w900,
                  color: Colors.white.withOpacity(0.6),
                  letterSpacing: 1.5,
                ),
              ),
              const SizedBox(height: 12),
              Text(
                _latestRecord == null ? 'Recording Required' : '${score.toInt()}% Stability',
                style: GoogleFonts.plusJakartaSans(
                  fontSize: 32,
                  fontWeight: FontWeight.w800,
                  color: Colors.white,
                  height: 1.1,
                ),
              ),
              const SizedBox(height: 6),
              Text(
                'Primary Concern: $concern',
                style: GoogleFonts.manrope(
                  fontSize: 15,
                  fontWeight: FontWeight.w600,
                  color: Colors.white.withOpacity(0.9),
                ),
              ),
              const SizedBox(height: 28),
              ElevatedButton(
                onPressed: () => context.push('/patient/chatbot'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.white,
                  foregroundColor: colorScheme.primary,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(100)),
                  elevation: 0,
                  padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 14),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text('Consult Health AI', style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800)),
                    const SizedBox(width: 8),
                    const Icon(Icons.auto_awesome_rounded, size: 16),
                  ],
                ),
              ),
            ],
          ),
          Positioned(
            right: -20,
            top: -10,
            child: Icon(
              Icons.health_and_safety_rounded,
              size: 140,
              color: Colors.white.withOpacity(0.08),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildBiomarkerBentoGrid(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;
    
    final dynamic scoresRaw = _latestRecord?['disease_scores'];
    final List scores = scoresRaw is List ? scoresRaw : [];
    
    double getRisk(String name) {
      final s = scores.firstWhere((element) => element['disease_name'] == name, orElse: () => {'risk_score': 0});
      return (s['risk_score'] as num).toDouble();
    }

    final neuroRisk = getRisk('neurological').toInt();
    final respRisk = getRisk('respiratory').toInt();
    final parkRisk = getRisk('parkinsons').toInt();
    final deprRisk = getRisk('depression').toInt();

    return GridView.count(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      crossAxisCount: 2,
      crossAxisSpacing: 16,
      mainAxisSpacing: 16,
      childAspectRatio: 1.1,
      children: [
        _buildBentoCard(
          context,
          'Neuro Stability',
          '${100 - neuroRisk}%',
          neuroRisk < 20 ? 'Optimal' : (neuroRisk < 50 ? 'Stable' : 'Alert'),
          Icons.vibration_rounded,
          colorScheme.secondary,
          colorScheme.secondaryContainer,
        ),
        _buildBentoCard(
          context,
          'Motor Status',
          '${100 - parkRisk}%',
          parkRisk < 20 ? 'Optimal' : 'Monitoring',
          Icons.waves_rounded,
          colorScheme.primary,
          colorScheme.primaryContainer,
        ),
        _buildBentoCard(
          context,
          'Respiratory',
          '${100 - respRisk}%',
          respRisk < 20 ? 'Optimal' : 'Active',
          Icons.air_rounded,
          const Color(0xFF6750A4),
          const Color(0xFFEADDFF),
        ),
        _buildBentoCard(
          context,
          'Vocal Energy',
          '${100 - deprRisk}%',
          deprRisk < 20 ? 'Normal' : 'Low',
          Icons.bolt_rounded,
          colorScheme.tertiary,
          colorScheme.tertiaryContainer,
        ),
      ],
    );
  }

  Widget _buildBentoCard(BuildContext context, String title, String value, String status, IconData icon, Color mainColor, Color containerColor) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF1A2228) : Colors.white,
        borderRadius: BorderRadius.circular(28),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF2A3439).withOpacity(0.04),
            blurRadius: 40,
            offset: const Offset(0, 20),
          ),
        ],
        border: Border.all(color: isDark ? const Color(0xFF2A3439) : const Color(0xFFDAE4EB).withOpacity(0.5)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Icon(icon, color: mainColor, size: 24),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: containerColor.withOpacity(0.2),
                  borderRadius: BorderRadius.circular(100),
                ),
                child: Text(
                  status,
                  style: TextStyle(color: mainColor, fontSize: 9, fontWeight: FontWeight.w900),
                ),
              ),
            ],
          ),
          const Spacer(),
          Text(title, style: GoogleFonts.manrope(fontSize: 13, fontWeight: FontWeight.bold, color: isDark ? Colors.grey[400] : Colors.grey[600])),
          const SizedBox(height: 4),
          Text(value, style: GoogleFonts.plusJakartaSans(fontSize: 22, fontWeight: FontWeight.w900, color: isDark ? Colors.white : const Color(0xFF2A3439))),
        ],
      ),
    );
  }

  Widget _buildTrendChartCard(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;
    final isDark = Theme.of(context).brightness == Brightness.dark;
    
    List<FlSpot> spots = [];

    if (_history != null && _history!.isNotEmpty) {
      for (int i = 0; i < _history!.length; i++) {
        spots.add(FlSpot(i.toDouble(), (_history![i]['overall_health_score'] as num).toDouble()));
      }
    }

    return Container(
      height: 260,
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF1A2228) : Colors.white,
        borderRadius: BorderRadius.circular(28),
        boxShadow: [
          BoxShadow(color: const Color(0xFF2A3439).withOpacity(0.04), blurRadius: 40, offset: const Offset(0, 20)),
        ],
        border: Border.all(color: isDark ? const Color(0xFF2A3439) : const Color(0xFFDAE4EB).withOpacity(0.5)),
      ),
      child: spots.isEmpty ? Center(child: Text('No historical trends available yet', style: GoogleFonts.manrope(color: Colors.grey))) : Column(
        children: [
          Expanded(
            child: LineChart(
              LineChartData(
                gridData: const FlGridData(show: false),
                titlesData: const FlTitlesData(show: false),
                borderData: FlBorderData(show: false),
                lineBarsData: [
                  LineChartBarData(
                    spots: spots,
                    isCurved: true,
                    color: colorScheme.primary,
                    barWidth: 4,
                    dotData: FlDotData(
                      show: true,
                      getDotPainter: (spot, percent, barData, index) => FlDotCirclePainter(
                        radius: 4,
                        color: Colors.white,
                        strokeWidth: 2,
                        strokeColor: colorScheme.primary,
                      ),
                    ),
                    belowBarData: BarAreaData(
                      show: true,
                      gradient: LinearGradient(
                        colors: [colorScheme.primary.withOpacity(0.15), colorScheme.primary.withOpacity(0.0)],
                        begin: Alignment.topCenter,
                        end: Alignment.bottomCenter,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Container(width: 8, height: 8, decoration: BoxDecoration(color: colorScheme.primary, shape: BoxShape.circle)),
              const SizedBox(width: 8),
              Text('Longitudinal Health Score', style: GoogleFonts.manrope(fontSize: 12, fontWeight: FontWeight.bold, color: Colors.grey)),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildAppointmentPrompt(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF1A2228) : Colors.white,
        borderRadius: BorderRadius.circular(28),
        boxShadow: [
          BoxShadow(color: const Color(0xFF2A3439).withOpacity(0.04), blurRadius: 40, offset: const Offset(0, 20)),
        ],
        border: Border.all(color: isDark ? const Color(0xFF2A3439) : const Color(0xFFDAE4EB).withOpacity(0.5)),
      ),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(2),
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              border: Border.all(color: colorScheme.primary.withOpacity(0.2), width: 2),
            ),
            child: const CircleAvatar(
              radius: 26,
              backgroundImage: NetworkImage('https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&auto=format&fit=crop&q=60'),
            ),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Dr. James Aris', style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800, fontSize: 16)),
                Text('Clinical Supervisor', style: GoogleFonts.manrope(color: isDark ? Colors.grey[400] : Colors.grey[600], fontSize: 12, fontWeight: FontWeight.bold)),
              ],
            ),
          ),
          IconButton(
            onPressed: () => context.push('/patient/chat'),
            icon: Icon(Icons.chat_bubble_outline_rounded, color: colorScheme.primary),
            style: IconButton.styleFrom(
              backgroundColor: colorScheme.primary.withOpacity(0.05),
              padding: const EdgeInsets.all(12),
            ),
          ),
        ],
      ),
    );
  }
}
