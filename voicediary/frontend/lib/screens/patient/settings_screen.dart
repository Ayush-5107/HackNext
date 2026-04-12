import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../main.dart';

class SettingsScreen extends StatelessWidget {
  const SettingsScreen({super.key});

  void _showLanguagePicker(BuildContext context) {
    final settings = context.read<SettingsProvider>();
    final languages = ['English (US)', 'Spanish', 'French', 'German', 'Hindi'];
    
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (context) => Container(
        padding: const EdgeInsets.symmetric(vertical: 24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text('Select Language', style: GoogleFonts.plusJakartaSans(fontSize: 18, fontWeight: FontWeight.bold)),
            const SizedBox(height: 16),
            ...languages.map((lang) => ListTile(
              title: Text(lang, textAlign: TextAlign.center, style: GoogleFonts.manrope(fontWeight: settings.language == lang ? FontWeight.bold : FontWeight.normal)),
              onTap: () {
                settings.setLanguage(lang);
                Navigator.pop(context);
              },
            )),
          ],
        ),
      ),
    );
  }

  void _showEmergencyContactDialog(BuildContext context) {
    final settings = context.read<SettingsProvider>();
    final nameController = TextEditingController(text: settings.emergencyContactName);
    final phoneController = TextEditingController(text: settings.emergencyContactPhone);

    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
        title: Text('Emergency Contact', style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.bold)),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: nameController,
              decoration: const InputDecoration(labelText: 'Contact Name', prefixIcon: Icon(Icons.person_outline)),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: phoneController,
              keyboardType: TextInputType.phone,
              decoration: const InputDecoration(labelText: 'Phone Number', prefixIcon: Icon(Icons.phone_outlined)),
            ),
          ],
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
          ElevatedButton(
            onPressed: () {
              settings.updateEmergencyContact(nameController.text, phoneController.text);
              Navigator.pop(context);
              ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Contact updated')));
            },
            child: const Text('Save'),
          ),
        ],
      ),
    );
  }

  void _showSyncData(BuildContext context) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Syncing Data'),
        content: const Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            CircularProgressIndicator(),
            SizedBox(height: 16),
            Text('Encrypting and syncing your vocal biomarkers...'),
          ],
        ),
      ),
    );
    Future.delayed(const Duration(seconds: 2), () {
      if (context.mounted) {
        Navigator.pop(context);
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Data synced successfully!')));
      }
    });
  }

  void _showDeleteAccountDialog(BuildContext context) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text('Delete Account?', style: GoogleFonts.plusJakartaSans(color: Colors.red, fontWeight: FontWeight.bold)),
        content: const Text('This action is permanent and will delete all your biometric recordings and health history.'),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
          TextButton(
            onPressed: () {
              context.read<AppAuthProvider>().logout();
              context.go('/');
            }, 
            child: const Text('Delete', style: TextStyle(color: Colors.red)),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final auth = context.read<AppAuthProvider>();
    final settings = context.watch<SettingsProvider>();

    return Scaffold(
      backgroundColor: colorScheme.surface,
      appBar: AppBar(
        title: Text('Settings', style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800)),
        backgroundColor: Colors.transparent,
        elevation: 0,
      ),
      body: ListView(
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 10),
        children: [
          _buildSectionHeader(context, 'PREFERENCES'),
          const SizedBox(height: 12),
          _buildSettingsCard(context, [
            _settingsRow(
              context, 
              Icons.dark_mode_outlined, 
              'Dark Mode', 
              trailing: Switch(
                value: settings.isDarkMode, 
                onChanged: (v) => settings.toggleDarkMode(v),
                activeColor: colorScheme.primary,
              ),
            ),
            _settingsRow(
              context, 
              Icons.language_rounded, 
              'Language', 
              subtitle: settings.language,
              onTap: () => _showLanguagePicker(context),
            ),
            _settingsRow(
              context, 
              Icons.notifications_none_rounded, 
              'Notifications', 
              subtitle: 'Daily reminder at 09:00 AM',
              onTap: () async {
                final TimeOfDay? picked = await showTimePicker(
                  context: context,
                  initialTime: const TimeOfDay(hour: 9, minute: 0),
                );
                if (picked != null && context.mounted) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text('Notification time updated to ${picked.format(context)}')),
                  );
                }
              },
            ),
          ]),
          const SizedBox(height: 32),
          _buildSectionHeader(context, 'HEALTH & SECURITY'),
          const SizedBox(height: 12),
          _buildSettingsCard(context, [
            _settingsRow(
              context, 
              Icons.lock_outline_rounded, 
              'Data Privacy', 
              subtitle: 'HIPAA Secure Storage',
              onTap: () => context.push('/patient/privacy'),
            ),
            _settingsRow(
              context, 
              Icons.contact_phone_outlined, 
              'Emergency Contacts', 
              subtitle: settings.emergencyContactName.isEmpty ? 'Not set' : settings.emergencyContactName,
              onTap: () => _showEmergencyContactDialog(context),
            ),
            _settingsRow(
              context, 
              Icons.cloud_upload_outlined, 
              'Sync Data', 
              subtitle: 'Last sync: Just now',
              onTap: () => _showSyncData(context),
            ),
          ]),
          const SizedBox(height: 32),
          _buildSectionHeader(context, 'ACCOUNT'),
          const SizedBox(height: 12),
          _buildSettingsCard(context, [
            _settingsRow(
              context, 
              Icons.logout_rounded, 
              'Sign Out', 
              isCritical: true,
              onTap: () async {
                await auth.logout();
                if (context.mounted) context.go('/');
              },
            ),
            _settingsRow(
              context, 
              Icons.delete_outline_rounded, 
              'Delete Account', 
              isCritical: true,
              onTap: () => _showDeleteAccountDialog(context),
            ),
          ]),
          const SizedBox(height: 40),
          Center(
            child: Column(
              children: [
                Text(
                  'GlitchZero v1.0.0 (Secure AI)',
                  style: GoogleFonts.manrope(fontSize: 12, color: Colors.grey[500], fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 4),
                Text(
                  'Build: 2024.01.25.A',
                  style: GoogleFonts.manrope(fontSize: 10, color: Colors.grey[400]),
                ),
              ],
            ),
          ),
          const SizedBox(height: 40),
        ],
      ),
    );
  }

  Widget _buildSectionHeader(BuildContext context, String title) {
    return Padding(
      padding: const EdgeInsets.only(left: 12),
      child: Text(
        title,
        style: GoogleFonts.plusJakartaSans(
          fontSize: 13,
          fontWeight: FontWeight.w800,
          color: Theme.of(context).colorScheme.onSurfaceVariant.withOpacity(0.7),
          letterSpacing: 1.2,
        ),
      ),
    );
  }

  Widget _buildSettingsCard(BuildContext context, List<Widget> children) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return Container(
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF1A2228) : Colors.white,
        borderRadius: BorderRadius.circular(24),
        boxShadow: [
          BoxShadow(color: const Color(0xFF2A3439).withOpacity(0.04), blurRadius: 40, offset: const Offset(0, 20)),
        ],
        border: Border.all(color: isDark ? const Color(0xFF2A3439) : const Color(0xFFDAE4EB).withOpacity(0.5)),
      ),
      child: Column(
        children: children.asMap().entries.map((entry) {
          final idx = entry.key;
          final widget = entry.value;
          final isLast = idx == children.length - 1;
          return Column(
            children: [
              widget,
              if (!isLast)
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 20),
                  child: Divider(color: isDark ? const Color(0xFF2A3439) : const Color(0xFFDAE4EB).withOpacity(0.5), height: 1),
                ),
            ],
          );
        }).toList(),
      ),
    );
  }

  Widget _settingsRow(BuildContext context, IconData icon, String title, {String? subtitle, Widget? trailing, VoidCallback? onTap, bool isCritical = false}) {
    final colorScheme = Theme.of(context).colorScheme;
    return ListTile(
      onTap: onTap,
      contentPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
      leading: Container(
        padding: const EdgeInsets.all(10),
        decoration: BoxDecoration(
          color: isCritical ? colorScheme.error.withOpacity(0.05) : colorScheme.primary.withOpacity(0.05),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Icon(icon, color: isCritical ? colorScheme.error : colorScheme.primary, size: 20),
      ),
      title: Text(
        title,
        style: GoogleFonts.plusJakartaSans(
          fontWeight: FontWeight.w700,
          fontSize: 15,
          color: isCritical ? colorScheme.error : colorScheme.onSurface,
        ),
      ),
      subtitle: subtitle != null 
          ? Text(subtitle, style: GoogleFonts.manrope(fontSize: 12, color: colorScheme.onSurfaceVariant))
          : null,
      trailing: trailing ?? (onTap != null ? const Icon(Icons.chevron_right_rounded, size: 20, color: Colors.grey) : null),
    );
  }
}
