import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:firebase_auth/firebase_auth.dart' hide AuthProvider;
import 'package:cloud_firestore/cloud_firestore.dart';
import '../../services/api_service.dart';
import '../../main.dart';

class OnboardingScreen extends StatefulWidget {
  final String? initialName;
  final String? initialEmail;

  const OnboardingScreen({super.key, this.initialName, this.initialEmail});

  @override
  State<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends State<OnboardingScreen> {
  final _formKey = GlobalKey<FormState>();
  final _apiService = ApiService();
  
  late final TextEditingController _nameController;
  late final TextEditingController _emailController;
  final _ageController = TextEditingController();
  final _conditionController = TextEditingController();
  final _medicationController = TextEditingController();
  final _emergencyNameController = TextEditingController();
  final _emergencyPhoneController = TextEditingController();
  
  bool _isLoading = false;
  String _selectedLanguage = 'English';

  @override
  void initState() {
    super.initState();
    _nameController = TextEditingController(text: widget.initialName);
    _emailController = TextEditingController(text: widget.initialEmail);
  }

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    _ageController.dispose();
    _conditionController.dispose();
    _medicationController.dispose();
    _emergencyNameController.dispose();
    _emergencyPhoneController.dispose();
    super.dispose();
  }

  Future<void> _completeOnboarding() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _isLoading = true);
    
    try {
      final User? firebaseUser = FirebaseAuth.instance.currentUser;
      if (firebaseUser == null) throw Exception('No authenticated user found.');

      final conditions = [_conditionController.text.toLowerCase()];

      // 1. Register with Medical Backend (FastAPI)
      final patient = await _apiService.createPatient(
        name: _nameController.text,
        email: _emailController.text,
        conditions: conditions,
        medicationName: _medicationController.text.isNotEmpty ? _medicationController.text : null,
      );

      // 2. Save detailed profile to Firestore
      await FirebaseFirestore.instance.collection('users').doc(firebaseUser.uid).set({
        'name': _nameController.text,
        'email': _emailController.text,
        'age': _ageController.text,
        'role': 'patient',
        'medical_id': patient['id'],
        'tracked_conditions': conditions,
        'medication': _medicationController.text,
        'language': _selectedLanguage,
        'emergency_contact': {
          'name': _emergencyNameController.text,
          'phone': _emergencyPhoneController.text,
        },
        'created_at': FieldValue.serverTimestamp(),
      });

      if (mounted) {
        // Save emergency contact to settings provider
        if (_emergencyNameController.text.isNotEmpty || _emergencyPhoneController.text.isNotEmpty) {
          Provider.of<SettingsProvider>(context, listen: false).updateEmergencyContact(
            _emergencyNameController.text, 
            _emergencyPhoneController.text
          );
        }

        await Provider.of<AppAuthProvider>(context, listen: false).login('patient', id: patient['id']);
        context.go('/patient/dashboard');
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Setup failed: ${e.toString()}')),
        );
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    
    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        title: Text('Health Profile', style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800)),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 10.0),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Personalize your health AI.',
                style: GoogleFonts.plusJakartaSans(
                  fontSize: 24,
                  fontWeight: FontWeight.w800,
                  color: colorScheme.primary,
                ),
              ),
              const SizedBox(height: 8),
              Text(
                'This information helps us calibrate our biomarker models to your specific demographics.',
                style: GoogleFonts.manrope(
                  fontSize: 14,
                  color: Colors.grey[600],
                  fontWeight: FontWeight.w500,
                ),
              ),
              const SizedBox(height: 32),
              _buildSectionHeader('BASIC INFO'),
              const SizedBox(height: 16),
              _buildTextField(
                controller: _nameController,
                label: 'Full Name',
                icon: Icons.person_outline_rounded,
                validator: (v) => v!.isEmpty ? 'Required' : null,
              ),
              const SizedBox(height: 16),
              _buildTextField(
                controller: _emailController,
                label: 'Email Address',
                icon: Icons.email_outlined,
                validator: (v) => v!.isEmpty ? 'Required' : null,
              ),
              const SizedBox(height: 16),
              _buildTextField(
                controller: _ageController,
                label: 'Age',
                icon: Icons.cake_outlined,
                keyboardType: TextInputType.number,
              ),
              const SizedBox(height: 32),
              _buildSectionHeader('MEDICAL DETAILS'),
              const SizedBox(height: 16),
              _buildTextField(
                controller: _conditionController,
                label: 'Tracked Condition',
                icon: Icons.medical_services_outlined,
                hint: 'e.g. Parkinsons, Respiratory',
                validator: (v) => v!.isEmpty ? 'Required' : null,
              ),
              const SizedBox(height: 16),
              _buildTextField(
                controller: _medicationController,
                label: 'Current Medication',
                icon: Icons.medication_outlined,
                hint: 'Optional',
              ),
              const SizedBox(height: 16),
              _buildDropdown(),
              const SizedBox(height: 32),
              _buildSectionHeader('EMERGENCY CONTACT'),
              const SizedBox(height: 16),
              _buildTextField(
                controller: _emergencyNameController,
                label: 'Contact Name',
                icon: Icons.contact_phone_outlined,
              ),
              const SizedBox(height: 16),
              _buildTextField(
                controller: _emergencyPhoneController,
                label: 'Phone Number',
                icon: Icons.phone_outlined,
                keyboardType: TextInputType.phone,
              ),
              const SizedBox(height: 48),
              ElevatedButton(
                onPressed: _isLoading ? null : _completeOnboarding,
                style: ElevatedButton.styleFrom(
                  backgroundColor: colorScheme.primary,
                  foregroundColor: Colors.white,
                  minimumSize: const Size(double.infinity, 64),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
                  elevation: 0,
                ),
                child: _isLoading 
                  ? const SizedBox(height: 24, width: 24, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 3))
                  : Text(
                      'Complete Setup',
                      style: GoogleFonts.plusJakartaSans(fontSize: 18, fontWeight: FontWeight.w800),
                    ),
              ),
              const SizedBox(height: 40),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildSectionHeader(String title) {
    return Text(
      title,
      style: GoogleFonts.plusJakartaSans(
        fontSize: 12,
        fontWeight: FontWeight.w900,
        color: const Color(0xFF2A3439).withOpacity(0.5),
        letterSpacing: 1.5,
      ),
    );
  }

  Widget _buildTextField({
    required TextEditingController controller, 
    required String label, 
    required IconData icon, 
    String? hint, 
    TextInputType? keyboardType,
    String? Function(String?)? validator
  }) {
    final colorScheme = Theme.of(context).colorScheme;
    return TextFormField(
      controller: controller,
      keyboardType: keyboardType,
      validator: validator,
      style: GoogleFonts.manrope(fontWeight: FontWeight.w600),
      decoration: InputDecoration(
        labelText: label,
        hintText: hint,
        labelStyle: GoogleFonts.plusJakartaSans(color: Colors.grey[600], fontWeight: FontWeight.w600, fontSize: 14),
        hintStyle: GoogleFonts.manrope(color: Colors.grey[400], fontSize: 14),
        filled: true,
        fillColor: const Color(0xFFF6FAFE),
        prefixIcon: Icon(icon, color: colorScheme.primary, size: 20),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: BorderSide.none,
        ),
        contentPadding: const EdgeInsets.all(20),
      ),
    );
  }

  Widget _buildDropdown() {
    final colorScheme = Theme.of(context).colorScheme;
    return DropdownButtonFormField<String>(
      value: _selectedLanguage,
      style: GoogleFonts.manrope(fontWeight: FontWeight.w600, color: Colors.black),
      decoration: InputDecoration(
        labelText: 'Language Preference',
        labelStyle: GoogleFonts.plusJakartaSans(color: Colors.grey[600], fontWeight: FontWeight.w600, fontSize: 14),
        filled: true,
        fillColor: const Color(0xFFF6FAFE),
        prefixIcon: Icon(Icons.language_rounded, color: colorScheme.primary, size: 20),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: BorderSide.none,
        ),
        contentPadding: const EdgeInsets.all(20),
      ),
      items: ['English', 'Spanish', 'Hindi', 'French']
          .map((label) => DropdownMenuItem(value: label, child: Text(label)))
          .toList(),
      onChanged: (v) => setState(() => _selectedLanguage = v!),
    );
  }
}
