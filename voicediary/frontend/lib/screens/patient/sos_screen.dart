import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:url_launcher/url_launcher.dart';

class SosScreen extends StatelessWidget {
  const SosScreen({super.key});

  Future<void> _makeEmergencyCall() async {
    final Uri launchUri = Uri(
      scheme: 'tel',
      path: '911',
    );
    if (await canLaunchUrl(launchUri)) {
      await launchUrl(launchUri);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    return Scaffold(
      backgroundColor: const Color(0xFFFFF7F6),
      appBar: AppBar(
        title: Text('Emergency SOS', style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800)),
        backgroundColor: Colors.transparent,
        elevation: 0,
      ),
      body: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 32.0),
        child: Column(
          children: [
            const SizedBox(height: 20),
            Container(
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(32),
                boxShadow: [
                  BoxShadow(color: colorScheme.error.withOpacity(0.08), blurRadius: 40, offset: const Offset(0, 20)),
                ],
              ),
              child: Column(
                children: [
                  Icon(Icons.warning_amber_rounded, size: 64, color: colorScheme.error),
                  const SizedBox(height: 24),
                  Text(
                    'Medical Emergency?',
                    style: GoogleFonts.plusJakartaSans(
                      fontSize: 24,
                      fontWeight: FontWeight.w800,
                      color: colorScheme.error,
                    ),
                  ),
                  const SizedBox(height: 12),
                  Text(
                    'Tapping the button below will immediately notify your emergency contacts, primary physician, and initiate a call to emergency services.',
                    textAlign: TextAlign.center,
                    style: GoogleFonts.manrope(
                      fontSize: 15,
                      height: 1.6,
                      color: const Color(0xFF576067),
                    ),
                  ),
                ],
              ),
            ),
            const Spacer(),
            _SOSButton(onTap: () {
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(
                  content: Text('Alerting emergency contacts...'),
                  backgroundColor: Color(0xFFAC3434),
                ),
              );
              _makeEmergencyCall();
            }),
            const Spacer(),
            Text(
              'Location sharing is active',
              style: GoogleFonts.manrope(
                fontSize: 13,
                fontWeight: FontWeight.w700,
                color: colorScheme.error.withOpacity(0.6),
              ),
            ),
            const SizedBox(height: 8),
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(Icons.location_on_rounded, size: 14, color: colorScheme.error.withOpacity(0.6)),
                const SizedBox(width: 4),
                Text(
                  'San Francisco, CA (GZ-Secure)',
                  style: GoogleFonts.manrope(
                    fontSize: 12,
                    color: Colors.grey,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 40),
            TextButton(
              onPressed: () => Navigator.pop(context),
              style: TextButton.styleFrom(foregroundColor: Colors.grey[600]),
              child: Text(
                'Cancel & Return',
                style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w700),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _SOSButton extends StatefulWidget {
  final VoidCallback onTap;
  const _SOSButton({required this.onTap});

  @override
  State<_SOSButton> createState() => _SOSButtonState();
}

class _SOSButtonState extends State<_SOSButton> with SingleTickerProviderStateMixin {
  late AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 2),
    )..repeat();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: widget.onTap,
      child: Stack(
        alignment: Alignment.center,
        children: [
          AnimatedBuilder(
            animation: _controller,
            builder: (context, child) {
              return Container(
                width: 200 + (40 * _controller.value),
                height: 200 + (40 * _controller.value),
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: const Color(0xFFAC3434).withOpacity(1 - _controller.value),
                ),
              );
            },
          ),
          Container(
            width: 180,
            height: 180,
            decoration: BoxDecoration(
              color: const Color(0xFFAC3434),
              shape: BoxShape.circle,
              boxShadow: [
                BoxShadow(
                  color: const Color(0xFFAC3434).withOpacity(0.4),
                  blurRadius: 30,
                  offset: const Offset(0, 10),
                )
              ],
            ),
            child: Center(
              child: Text(
                'SOS',
                style: GoogleFonts.plusJakartaSans(
                  color: Colors.white,
                  fontSize: 40,
                  fontWeight: FontWeight.w900,
                  letterSpacing: 2,
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
