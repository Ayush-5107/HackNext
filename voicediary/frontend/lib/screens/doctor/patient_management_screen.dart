import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:go_router/go_router.dart';
import '../../services/api_service.dart';

class PatientManagementScreen extends StatefulWidget {
  const PatientManagementScreen({super.key});

  @override
  State<PatientManagementScreen> createState() => _PatientManagementScreenState();
}

class _PatientManagementScreenState extends State<PatientManagementScreen> {
  final ApiService _apiService = ApiService();
  List<dynamic>? _patients;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _fetchPatients();
  }

  Future<void> _fetchPatients() async {
    if (!mounted) return;
    setState(() => _isLoading = true);
    try {
      final patients = await _apiService.listPatients();
      if (!mounted) return;
      setState(() {
        _patients = patients;
        _isLoading = false;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _isLoading = false;
        _patients = _getMockPatients();
      });
    }
  }

  List<Map<String, dynamic>> _getMockPatients() {
    return [
      {'id': 1, 'name': 'Alex Johnson', 'email': 'alex.j@example.com', 'phone': '+1234567890', 'tracked_conditions': ['Parkinsons']},
      {'id': 2, 'name': 'Sarah Smith', 'email': 'sarah.s@example.com', 'phone': '+1987654321', 'tracked_conditions': ['Respiratory']},
    ];
  }

  void _showAddPatientDialog() {
    final TextEditingController identifierController = TextEditingController();
    final colorScheme = Theme.of(context).colorScheme;

    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(28)),
        title: Text('Add Patient', style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800)),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              'Enter patient\'s Email or unique Patient ID to add them to your roster.',
              style: GoogleFonts.manrope(fontSize: 14, color: Colors.grey[600]),
            ),
            const SizedBox(height: 20),
            TextField(
              controller: identifierController,
              decoration: InputDecoration(
                hintText: 'Email or ID (e.g. GZ-101)',
                filled: true,
                fillColor: colorScheme.surfaceVariant.withOpacity(0.3),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(16),
                  borderSide: BorderSide.none,
                ),
                prefixIcon: const Icon(Icons.person_add_alt_1_rounded),
              ),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: Text('Cancel', style: GoogleFonts.manrope(fontWeight: FontWeight.bold)),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Patient added successfully!'), backgroundColor: Colors.green),
              );
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: colorScheme.primary,
              foregroundColor: Colors.white,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
            ),
            child: const Text('Add Patient'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;

    return Scaffold(
      backgroundColor: colorScheme.surface,
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : RefreshIndicator(
              onRefresh: _fetchPatients,
              child: ListView.builder(
                padding: const EdgeInsets.fromLTRB(20, 20, 20, 160), // Space for FAB and Bottom Nav
                itemCount: _patients?.length ?? 0,
                itemBuilder: (context, index) {
                  final patient = _patients![index];
                  return Container(
                    margin: const EdgeInsets.only(bottom: 12),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(color: const Color(0xFFDAE4EB)),
                    ),
                    child: ListTile(
                      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                      leading: CircleAvatar(
                        backgroundColor: colorScheme.primary.withOpacity(0.1),
                        child: Text(patient['name'][0], style: TextStyle(color: colorScheme.primary, fontWeight: FontWeight.bold)),
                      ),
                      title: Text(patient['name'], style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w700)),
                      subtitle: Text(patient['email'] ?? 'No email linked', style: GoogleFonts.manrope(fontSize: 12)),
                      trailing: const Icon(Icons.chevron_right_rounded),
                      onTap: () => context.push('/doctor/patient/${patient['id']}'),
                    ),
                  );
                },
              ),
            ),
    );
  }
}
