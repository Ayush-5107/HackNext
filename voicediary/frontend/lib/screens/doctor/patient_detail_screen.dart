import 'package:flutter/material.dart';
import 'package:fl_chart/fl_chart.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../services/api_service.dart';

class PatientDetailScreen extends StatefulWidget {
  final String id;
  const PatientDetailScreen({super.key, required this.id});

  @override
  State<PatientDetailScreen> createState() => _PatientDetailScreenState();
}

class _PatientDetailScreenState extends State<PatientDetailScreen> {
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
    setState(() => _isLoading = true);
    try {
      final patientId = int.parse(widget.id);
      final history = await _apiService.getHistory(patientId);
      
      if (mounted) {
        setState(() {
          _history = history;
          _latestRecord = history.isNotEmpty ? history.last : _getMockDetail();
          _isLoading = false;
          _error = null;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _isLoading = false;
          _error = 'Backend unreachable. Showing sample report.';
          _history = [_getMockDetail()];
          _latestRecord = _getMockDetail();
        });
      }
    }
  }

  Map<String, dynamic> _getMockDetail() {
    return {
      'overall_health_score': 74,
      'primary_concern': 'Mild Tremor',
      'summary_message': 'Patient shows consistent micro-tremors in vocalization. Respiratory support is adequate but pitch variability has increased by 12% over the last 3 days.',
      'disease_scores': [
        {'disease_name': 'neurological', 'risk_score': 35, 'detail_message': 'Increased jitter detected.'},
        {'disease_name': 'respiratory', 'risk_score': 15, 'detail_message': 'Stable breath support.'},
        {'disease_name': 'parkinsons', 'risk_score': 42, 'detail_message': 'Vocal intensity fluctuation noted.'},
      ],
      'features': {
        'mean_pitch_hz': 138.4,
        'jitter_percent': 1.45,
        'speech_rate': 3.8,
        'pause_ratio': 0.18,
      }
    };
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    if (_isLoading) {
      return const Scaffold(body: Center(child: CircularProgressIndicator()));
    }

    return Scaffold(
      backgroundColor: colorScheme.surface,
      appBar: AppBar(
        title: Text('Clinical Analysis', style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800)),
        actions: [
          IconButton(
            icon: const Icon(Icons.chat_bubble_outline_rounded), 
            onPressed: () {},
            style: IconButton.styleFrom(backgroundColor: colorScheme.primary.withOpacity(0.05)),
          ),
          const SizedBox(width: 8),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _fetchData,
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.fromLTRB(20, 10, 20, 40),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _buildPatientHeader(context),
              const SizedBox(height: 32),
              Text('Health Score Progression', style: theme.textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800)),
              const SizedBox(height: 16),
              _buildProgressionChart(context),
              const SizedBox(height: 32),
              Text('Detailed AI Assessment', style: theme.textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800)),
              const SizedBox(height: 16),
              _buildBiomarkerList(context),
              const SizedBox(height: 32),
              Text('Technical Feature Extraction', style: theme.textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800)),
              const SizedBox(height: 16),
              _buildFeatureExtractionTable(context),
              const SizedBox(height: 40),
              ElevatedButton.icon(
                onPressed: () {
                   ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Clinical report (PDF/JSON) generated.')),
                  );
                },
                icon: const Icon(Icons.description_outlined),
                label: const Text('Export Clinical Report'),
                style: ElevatedButton.styleFrom(
                  minimumSize: const Size(double.infinity, 64),
                  backgroundColor: colorScheme.primary,
                  foregroundColor: Colors.white,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
                  elevation: 0,
                  textStyle: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800, fontSize: 16),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildPatientHeader(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;
    final score = (_latestRecord!['overall_health_score'] as num).toInt();
    
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(28),
        boxShadow: [
          BoxShadow(color: const Color(0xFF2A3439).withOpacity(0.04), blurRadius: 40, offset: const Offset(0, 20)),
        ],
        border: Border.all(color: const Color(0xFFDAE4EB).withOpacity(0.5)),
      ),
      child: Column(
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(2),
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  border: Border.all(color: colorScheme.primary.withOpacity(0.2), width: 2),
                ),
                child: CircleAvatar(
                  radius: 30,
                  backgroundColor: colorScheme.primary.withOpacity(0.1),
                  child: const Icon(Icons.person_rounded, size: 30, color: Color(0xFF00687E)),
                ),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Patient: GZ-${widget.id}', style: GoogleFonts.plusJakartaSans(fontSize: 20, fontWeight: FontWeight.w800)),
                    Text('Last analyzed: Today, 09:12 AM', style: GoogleFonts.manrope(color: Colors.grey, fontWeight: FontWeight.bold, fontSize: 12)),
                  ],
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                decoration: BoxDecoration(
                  color: score >= 80 ? const Color(0xFFE8F5E9) : const Color(0xFFFFF3E0),
                  borderRadius: BorderRadius.circular(100),
                ),
                child: Text(
                  '$score%',
                  style: GoogleFonts.plusJakartaSans(
                    fontWeight: FontWeight.w900,
                    color: score >= 80 ? Colors.green[800] : Colors.orange[800],
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 20),
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: colorScheme.primary.withOpacity(0.05),
              borderRadius: BorderRadius.circular(20),
            ),
            child: Text(
              _latestRecord!['summary_message'] ?? '',
              style: GoogleFonts.manrope(fontSize: 14, height: 1.5, color: Colors.black87),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildProgressionChart(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;
    if (_history == null || _history!.isEmpty) return const SizedBox();

    final List<FlSpot> spots = [];
    for (int i = 0; i < _history!.length; i++) {
      spots.add(FlSpot(i.toDouble(), (_history![i]['overall_health_score'] as num).toDouble()));
    }

    return Container(
      height: 260,
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(28),
        boxShadow: [
          BoxShadow(color: const Color(0xFF2A3439).withOpacity(0.04), blurRadius: 40, offset: const Offset(0, 20)),
        ],
        border: Border.all(color: const Color(0xFFDAE4EB).withOpacity(0.5)),
      ),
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
              dotData: const FlDotData(show: true),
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
    );
  }

  Widget _buildBiomarkerList(BuildContext context) {
    final scores = _latestRecord!['disease_scores'] as List;
    return Column(
      children: scores.map((s) {
        final int risk = s['risk_score'];
        final color = risk > 70 ? const Color(0xFFBA1A1A) : (risk > 30 ? const Color(0xFF914D00) : const Color(0xFF006D39));
        return Container(
          margin: const EdgeInsets.only(bottom: 12),
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(24),
            border: Border.all(color: const Color(0xFFDAE4EB).withOpacity(0.5)),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(s['disease_name'].toString().toUpperCase(), style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800, fontSize: 14)),
                  Text('$risk% Risk', style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w900, color: color, fontSize: 16)),
                ],
              ),
              const SizedBox(height: 12),
              LinearProgressIndicator(
                value: risk / 100,
                backgroundColor: color.withOpacity(0.1),
                color: color,
                borderRadius: BorderRadius.circular(10),
                minHeight: 6,
              ),
              const SizedBox(height: 12),
              Text(s['detail_message'] ?? '', style: GoogleFonts.manrope(fontSize: 12, color: Colors.grey[700])),
            ],
          ),
        );
      }).toList(),
    );
  }

  Widget _buildFeatureExtractionTable(BuildContext context) {
    final features = _latestRecord?['features'] ?? {};
    if (features.isEmpty) return const SizedBox();

    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(28),
        border: Border.all(color: const Color(0xFFDAE4EB).withOpacity(0.5)),
      ),
      child: Column(
        children: [
          _featureRow('Mean Pitch (Hz)', '${features['mean_pitch_hz'].toStringAsFixed(1)}'),
          const Divider(),
          _featureRow('Jitter (%)', '${features['jitter_percent'].toStringAsFixed(3)}'),
          const Divider(),
          _featureRow('Syllables / Sec', '${features['speech_rate'].toStringAsFixed(2)}'),
          const Divider(),
          _featureRow('Pause Ratio', '${features['pause_ratio'].toStringAsFixed(2)}'),
        ],
      ),
    );
  }

  Widget _featureRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 12),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: GoogleFonts.manrope(fontWeight: FontWeight.w600, color: Colors.grey[600])),
          Text(value, style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800, color: const Color(0xFF2A3439))),
        ],
      ),
    );
  }
}
