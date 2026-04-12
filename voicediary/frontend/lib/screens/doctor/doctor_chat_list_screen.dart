import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:go_router/go_router.dart';
import '../../services/api_service.dart';

class DoctorChatListScreen extends StatefulWidget {
  const DoctorChatListScreen({super.key});

  @override
  State<DoctorChatListScreen> createState() => _DoctorChatListScreenState();
}

class _DoctorChatListScreenState extends State<DoctorChatListScreen> {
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
      {'id': 1, 'name': 'Alex Johnson', 'phone': '+1234567890', 'lastMessage': 'Hello Doctor, I sent my recording.'},
      {'id': 2, 'name': 'Sarah Smith', 'phone': '+1987654321', 'lastMessage': 'Thank you for the feedback.'},
    ];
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
                padding: const EdgeInsets.fromLTRB(20, 20, 20, 100), // Padded for bottom nav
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
                      contentPadding: const EdgeInsets.all(16),
                      leading: Stack(
                        children: [
                          CircleAvatar(
                            radius: 28,
                            backgroundColor: colorScheme.primary.withOpacity(0.1),
                            child: Text(patient['name']?[0] ?? 'P', style: TextStyle(color: colorScheme.primary, fontWeight: FontWeight.bold, fontSize: 20)),
                          ),
                          Positioned(
                            right: 0,
                            bottom: 0,
                            child: Container(
                              width: 14,
                              height: 14,
                              decoration: BoxDecoration(
                                color: Colors.green,
                                shape: BoxShape.circle,
                                border: Border.all(color: Colors.white, width: 2),
                              ),
                            ),
                          ),
                        ],
                      ),
                      title: Text(patient['name'] ?? 'Patient', style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800)),
                      subtitle: Text(
                        patient['lastMessage'] ?? 'No messages yet',
                        style: GoogleFonts.manrope(fontSize: 13, color: Colors.grey[600]),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                      trailing: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Text('10:45 AM', style: GoogleFonts.manrope(fontSize: 10, color: Colors.grey)),
                          const SizedBox(height: 4),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                            decoration: BoxDecoration(color: colorScheme.primary, borderRadius: BorderRadius.circular(10)),
                            child: const Text('1', style: TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.bold)),
                          ),
                        ],
                      ),
                      onTap: () {
                        context.push('/doctor/chat/${patient['id']}', extra: patient);
                      },
                    ),
                  );
                },
              ),
            ),
    );
  }
}
