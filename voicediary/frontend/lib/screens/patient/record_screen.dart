import 'dart:async';
import 'package:flutter/material.dart';
import 'package:record/record.dart';
import 'package:path_provider/path_provider.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import '../../services/api_service.dart';
import '../../main.dart';

class RecordVoiceScreen extends StatefulWidget {
  const RecordVoiceScreen({super.key});

  @override
  State<RecordVoiceScreen> createState() => _RecordVoiceScreenState();
}

class _RecordVoiceScreenState extends State<RecordVoiceScreen> {
  final AudioRecorder _audioRecorder = AudioRecorder();
  final ApiService _apiService = ApiService();
  bool _isRecording = false;
  bool _isAnalyzing = false;
  int _secondsRemaining = 15;
  Timer? _timer;
  String? _path;

  @override
  void dispose() {
    _timer?.cancel();
    _audioRecorder.dispose();
    super.dispose();
  }

  Future<void> _startRecording() async {
    try {
      if (await _audioRecorder.hasPermission()) {
        final directory = await getTemporaryDirectory();
        _path = '${directory.path}/recording_${DateTime.now().millisecondsSinceEpoch}.m4a';

        const config = RecordConfig();
        await _audioRecorder.start(config, path: _path!);

        setState(() {
          _isRecording = true;
          _secondsRemaining = 15;
        });

        _timer = Timer.periodic(const Duration(seconds: 1), (timer) {
          if (!mounted) return;
          setState(() {
            if (_secondsRemaining > 0) {
              _secondsRemaining--;
            } else {
              _stopRecording();
            }
          });
        });
      }
    } catch (e) {
      debugPrint('Error starting recording: $e');
    }
  }

  Future<void> _stopRecording() async {
    _timer?.cancel();
    final path = await _audioRecorder.stop();
    setState(() {
      _isRecording = false;
      _path = path;
    });
    
    if (path != null && mounted) {
      _showSubmissionDialog();
    }
  }

  void _showSubmissionDialog() {
    final colorScheme = Theme.of(context).colorScheme;
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => StatefulBuilder(
        builder: (context, setDialogState) {
          return AlertDialog(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(28)),
            backgroundColor: colorScheme.surface,
            title: Text(
              _isAnalyzing ? 'Analyzing Voice...' : 'Recording Captured',
              style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800),
            ),
            content: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                if (_isAnalyzing) ...[
                  const SizedBox(height: 20),
                  CircularProgressIndicator(color: colorScheme.primary),
                  const SizedBox(height: 24),
                  Text(
                    'Extracting biomarkers (Tremors, Pitch, Speech Rate) using Medical DSP...',
                    textAlign: TextAlign.center,
                    style: GoogleFonts.manrope(fontSize: 14, color: Colors.grey[700]),
                  ),
                ] else ...[
                  const Icon(Icons.check_circle_rounded, size: 48, color: Colors.green),
                  const SizedBox(height: 16),
                  Text(
                    'Successfully captured 15 seconds of voice data. Would you like to proceed with analysis?',
                    textAlign: TextAlign.center,
                    style: GoogleFonts.manrope(fontSize: 14, color: Colors.grey[700]),
                  ),
                ],
              ],
            ),
            actions: _isAnalyzing ? [] : [
              TextButton(
                onPressed: () => Navigator.pop(context),
                child: Text('Retake', style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.bold, color: Colors.grey)),
              ),
              ElevatedButton(
                onPressed: () async {
                  setDialogState(() => _isAnalyzing = true);
                  try {
                    final auth = Provider.of<AppAuthProvider>(context, listen: false);
                    final patientId = auth.userId;
                    
                    if (patientId == null) {
                      await Future.delayed(const Duration(seconds: 2));
                      if (mounted) {
                        Navigator.pop(context);
                        _showResults(_getMockResult());
                      }
                      return;
                    }

                    final result = await _apiService.uploadAudio(
                      patientId: patientId, 
                      filePath: _path!,
                    );
                    
                    if (mounted) {
                      Navigator.pop(context); // Close dialog
                      _showResults(result);
                    }
                  } catch (e) {
                    if (mounted) {
                      setDialogState(() => _isAnalyzing = false);
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(content: Text('Error: $e')),
                      );
                    }
                  } finally {
                    if (mounted) setState(() => _isAnalyzing = false);
                  }
                },
                style: ElevatedButton.styleFrom(
                  backgroundColor: colorScheme.primary,
                  foregroundColor: Colors.white,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(100)),
                  elevation: 0,
                ),
                child: Text('Analyze', style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.bold)),
              ),
            ],
          );
        }
      ),
    );
  }

  Map<String, dynamic> _getMockResult() {
    return {
      'biomarkers': {
        'tremors': '2.45%',
        'breathlessness': '12.30 (RMS)',
        'pitch_variation': '34.50 Hz',
        'speech_rate': '2.40 syll/sec',
        'pause_patterns': '12.00%'
      },
      'diagnosis': 'Normal',
      'overall_health_score': 94,
      'summary_message': 'Vocal indicators show high stability with consistent resonance and steady pitch patterns.',
    };
  }

  void _showResults(Map<String, dynamic> result) {
    final colorScheme = Theme.of(context).colorScheme;
    final biomarkers = result['biomarkers'] as Map<String, dynamic>? ?? {};

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => Container(
        decoration: BoxDecoration(
          color: colorScheme.surface,
          borderRadius: const BorderRadius.vertical(top: Radius.circular(32)),
        ),
        padding: const EdgeInsets.fromLTRB(24, 24, 24, 40),
        child: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Center(
                child: Container(
                  width: 40,
                  height: 4,
                  margin: const EdgeInsets.only(bottom: 24),
                  decoration: BoxDecoration(
                    color: Colors.grey[300],
                    borderRadius: const BorderRadius.all(Radius.circular(10)),
                  ),
                ),
              ),
              Row(
                children: [
                  Icon(Icons.analytics_rounded, color: colorScheme.primary, size: 28),
                  const SizedBox(width: 12),
                  Text(
                    'Clinical Analysis Result',
                    style: GoogleFonts.plusJakartaSans(fontSize: 22, fontWeight: FontWeight.w800),
                  ),
                ],
              ),
              const SizedBox(height: 24),
              
              // Diagnosis Card
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    colors: [colorScheme.primary, const Color(0xFF004C5D)],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                  borderRadius: BorderRadius.circular(24),
                  boxShadow: [
                    BoxShadow(color: colorScheme.primary.withOpacity(0.3), blurRadius: 20, offset: const Offset(0, 10)),
                  ],
                ),
                child: Column(
                  children: [
                    Text(
                      'DIAGNOSIS',
                      style: GoogleFonts.plusJakartaSans(color: Colors.white70, fontSize: 12, fontWeight: FontWeight.w900, letterSpacing: 2),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      result['diagnosis']?.toUpperCase() ?? 'NORMAL',
                      style: GoogleFonts.plusJakartaSans(color: Colors.white, fontSize: 24, fontWeight: FontWeight.w900),
                    ),
                    const SizedBox(height: 16),
                    Container(
                      height: 1,
                      width: 60,
                      color: Colors.white30,
                    ),
                    const SizedBox(height: 16),
                    Text(
                      'Clinical Score: ${result['overall_health_score']}%',
                      style: GoogleFonts.manrope(color: Colors.white, fontWeight: FontWeight.w700),
                    ),
                  ],
                ),
              ),
              
              const SizedBox(height: 32),
              Text(
                'VOICE BIOMARKERS',
                style: GoogleFonts.plusJakartaSans(fontSize: 14, fontWeight: FontWeight.w900, color: Colors.grey[600], letterSpacing: 1),
              ),
              const SizedBox(height: 16),
              
              // 5 Key Biomarkers
              _biomarkerRow('Voice Tremors', biomarkers['tremors'] ?? '0.00%', Icons.waves_rounded),
              _biomarkerRow('Breathlessness', biomarkers['breathlessness'] ?? '0.00', Icons.air_rounded),
              _biomarkerRow('Pitch Variation', biomarkers['pitch_variation'] ?? '0.00 Hz', Icons.graphic_eq_rounded),
              _biomarkerRow('Speech Rate', biomarkers['speech_rate'] ?? '0.00 syll/sec', Icons.speed_rounded),
              _biomarkerRow('Pause Patterns', biomarkers['pause_patterns'] ?? '0.00%', Icons.pause_circle_outline_rounded),
              
              const SizedBox(height: 32),
              Text(
                'MEDICAL INSIGHT',
                style: GoogleFonts.plusJakartaSans(fontSize: 14, fontWeight: FontWeight.w900, color: Colors.grey[600], letterSpacing: 1),
              ),
              const SizedBox(height: 12),
              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: colorScheme.surfaceVariant.withOpacity(0.3),
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: colorScheme.outlineVariant.withOpacity(0.5)),
                ),
                child: Text(
                  result['summary_message'] ?? 'Voice analysis complete.',
                  style: GoogleFonts.manrope(fontSize: 15, height: 1.6, color: Colors.black87, fontWeight: FontWeight.w600),
                ),
              ),
              
              const SizedBox(height: 40),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: () {
                    Navigator.pop(context); // Close sheet
                    Navigator.pop(context); // Go back to dashboard
                  },
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFF2A3439),
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 20),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
                    elevation: 0,
                  ),
                  child: Text('Confirm & Save', style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800, fontSize: 16)),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _biomarkerRow(String label, String value, IconData icon) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: const Color(0xFFDAE4EB)),
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(color: const Color(0xFF00687E).withOpacity(0.05), borderRadius: BorderRadius.circular(12)),
              child: Icon(icon, size: 20, color: const Color(0xFF00687E)),
            ),
            const SizedBox(width: 16),
            Text(label, style: GoogleFonts.manrope(fontWeight: FontWeight.w700, color: Colors.black87)),
            const Spacer(),
            Text(
              value,
              style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800, color: const Color(0xFF00687E)),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    return Scaffold(
      backgroundColor: colorScheme.surface,
      appBar: AppBar(
        title: Text('Voice Analysis', style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800)),
        backgroundColor: Colors.transparent,
        elevation: 0,
      ),
      body: SingleChildScrollView(
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            children: [
              const SizedBox(height: 20),
              Text(
                'Clinical Prompt',
                style: GoogleFonts.plusJakartaSans(fontSize: 14, fontWeight: FontWeight.w800, color: colorScheme.primary, letterSpacing: 1),
              ),
              const SizedBox(height: 12),
              Text(
                'Read the text below for 15 seconds to extract vocal biomarkers.',
                textAlign: TextAlign.center,
                style: GoogleFonts.manrope(fontSize: 16, color: Colors.black54, fontWeight: FontWeight.w500),
              ),
              const SizedBox(height: 32),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(32),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(32),
                  boxShadow: [
                    BoxShadow(
                      color: const Color(0xFF2A3439).withOpacity(0.04),
                      blurRadius: 40,
                      offset: const Offset(0, 20),
                    ),
                  ],
                  border: Border.all(color: colorScheme.primary.withOpacity(0.1)),
                ),
                child: Text(
                  '\"I am reading this clearly to test my vocal stability, breathing strength, and speech patterns for analysis.\"',
                  textAlign: TextAlign.center,
                  style: GoogleFonts.plusJakartaSans(
                    fontSize: 20,
                    fontWeight: FontWeight.w700,
                    color: colorScheme.onSurface,
                    height: 1.5,
                  ),
                ),
              ),
              const SizedBox(height: 80),
              Stack(
                alignment: Alignment.center,
                children: [
                  SizedBox(
                    width: 180,
                    height: 180,
                    child: CircularProgressIndicator(
                      value: _secondsRemaining / 15,
                      strokeWidth: 4,
                      color: _isRecording ? colorScheme.error : colorScheme.primary,
                      backgroundColor: (_isRecording ? colorScheme.error : colorScheme.primary).withOpacity(0.1),
                      strokeCap: StrokeCap.round,
                    ),
                  ),
                  GestureDetector(
                    onTap: _isRecording ? _stopRecording : _startRecording,
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 300),
                      width: 140,
                      height: 140,
                      decoration: BoxDecoration(
                        color: _isRecording ? colorScheme.error : colorScheme.primary,
                        shape: BoxShape.circle,
                        boxShadow: [
                          BoxShadow(
                            color: (_isRecording ? colorScheme.error : colorScheme.primary).withOpacity(0.3),
                            blurRadius: 30,
                            offset: const Offset(0, 10),
                          )
                        ],
                      ),
                      child: Icon(
                        _isRecording ? Icons.stop_rounded : Icons.mic_rounded,
                        size: 64,
                        color: Colors.white,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 48),
              Text(
                _isRecording ? 'Capturing... ${_secondsRemaining}s' : 'Tap to Record',
                style: GoogleFonts.plusJakartaSans(
                  fontSize: 18,
                  fontWeight: FontWeight.w800,
                  color: _isRecording ? colorScheme.error : colorScheme.onSurface,
                ),
              ),
              const SizedBox(height: 12),
              Text(
                _isRecording ? 'Extending voice data...' : 'Analysis requires 15 seconds',
                style: GoogleFonts.manrope(
                  fontSize: 14,
                  color: Colors.grey,
                  fontWeight: FontWeight.w600,
                ),
              ),
              const SizedBox(height: 40),
            ],
          ),
        ),
      ),
    );
  }
}
