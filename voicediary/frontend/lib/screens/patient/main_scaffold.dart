import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../main.dart';
import '../../services/api_service.dart';
import 'dashboard_screen.dart';
import 'history_screen.dart';
import 'insights_screen.dart';
import 'profile_screen.dart';

class MainScaffold extends StatefulWidget {
  final int initialIndex;
  const MainScaffold({super.key, this.initialIndex = 0});

  @override
  State<MainScaffold> createState() => _MainScaffoldState();
}

class _MainScaffoldState extends State<MainScaffold> {
  late PageController _pageController;
  late int _selectedIndex;
  final ApiService _apiService = ApiService();
  Map<String, dynamic>? _patientData;

  @override
  void initState() {
    super.initState();
    _selectedIndex = widget.initialIndex;
    _pageController = PageController(initialPage: _selectedIndex);
    _loadPatientInfo();
  }

  Future<void> _loadPatientInfo() async {
    final auth = Provider.of<AppAuthProvider>(context, listen: false);
    if (auth.userId != null) {
      try {
        final data = await _apiService.getPatient(auth.userId!);
        if (mounted) {
          setState(() {
            _patientData = data;
          });
        }
      } catch (_) {}
    }
  }

  @override
  void dispose() {
    _pageController.dispose();
    super.dispose();
  }

  void _onPageChanged(int index) {
    setState(() {
      _selectedIndex = index;
    });
  }

  void _onItemTapped(int index) {
    _pageController.animateToPage(
      index,
      duration: const Duration(milliseconds: 400),
      curve: Curves.easeOutQuint,
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    return Scaffold(
      extendBody: true,
      appBar: AppBar(
        leading: Builder(
          builder: (context) => IconButton(
            icon: const Icon(Icons.menu_rounded),
            onPressed: () => Scaffold.of(context).openDrawer(),
          ),
        ),
        title: Text(
          _getAppBarTitle(_selectedIndex),
          style: GoogleFonts.plusJakartaSans(
            fontWeight: FontWeight.w800,
            fontSize: 20,
            color: colorScheme.primary,
          ),
        ),
        actions: [
          Container(
            margin: const EdgeInsets.only(right: 16),
            decoration: BoxDecoration(
              color: colorScheme.primaryContainer.withOpacity(0.2),
              shape: BoxShape.circle,
            ),
            child: IconButton(
              icon: Icon(Icons.notifications_none_rounded, color: colorScheme.primary),
              onPressed: () => _showNotifications(context),
            ),
          ),
        ],
      ),
      drawer: _buildDrawer(context),
      body: SafeArea(
        bottom: false,
        child: PageView(
          controller: _pageController,
          onPageChanged: _onPageChanged,
          physics: const BouncingScrollPhysics(),
          children: const [
            PatientDashboard(),
            PatientHistoryScreen(),
            InsightsScreen(),
            ProfileScreen(),
          ],
        ),
      ),
      floatingActionButton: _buildFAB(context),
      floatingActionButtonLocation: FloatingActionButtonLocation.endFloat,
      bottomNavigationBar: SafeArea(
        child: _buildCustomBottomNavBar(context),
      ),
    );
  }

  Widget? _buildFAB(BuildContext context) {
    if (_selectedIndex != 0) return null;
    
    final colorScheme = Theme.of(context).colorScheme;
    return Padding(
      padding: const EdgeInsets.only(bottom: 80.0, right: 8.0),
      child: FloatingActionButton(
        onPressed: () => context.push('/patient/record'),
        backgroundColor: colorScheme.primary,
        foregroundColor: Colors.white,
        elevation: 6,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        child: const Icon(Icons.mic_rounded, size: 28),
      ),
    );
  }

  Widget _buildCustomBottomNavBar(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return Container(
      margin: const EdgeInsets.fromLTRB(24, 0, 24, 12),
      height: 72,
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF1A2228).withOpacity(0.95) : Colors.white.withOpacity(0.95),
        borderRadius: BorderRadius.circular(100),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF2A3439).withOpacity(0.15),
            blurRadius: 30,
            offset: const Offset(0, 10),
          ),
        ],
        border: Border.all(color: isDark ? Colors.white.withOpacity(0.1) : Colors.white.withOpacity(0.5)),
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(100),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceAround,
          children: [
            _buildNavItem(0, Icons.home_rounded, 'Home'),
            _buildNavItem(1, Icons.monitor_heart_rounded, 'Health'),
            _buildNavItem(2, Icons.analytics_rounded, 'Insights'),
            _buildNavItem(3, Icons.person_rounded, 'Profile'),
          ],
        ),
      ),
    );
  }

  Widget _buildNavItem(int index, IconData icon, String label) {
    final isSelected = _selectedIndex == index;
    final colorScheme = Theme.of(context).colorScheme;
    
    return GestureDetector(
      onTap: () => _onItemTapped(index),
      behavior: HitTestBehavior.opaque,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 300),
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        decoration: BoxDecoration(
          color: isSelected ? colorScheme.secondaryContainer : Colors.transparent,
          borderRadius: BorderRadius.circular(100),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              icon,
              color: isSelected ? colorScheme.onSecondaryContainer : const Color(0xFF576067),
              size: 24,
            ),
            if (isSelected) ...[
              const SizedBox(width: 8),
              Text(
                label,
                style: GoogleFonts.plusJakartaSans(
                  color: colorScheme.onSecondaryContainer,
                  fontWeight: FontWeight.bold,
                  fontSize: 12,
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }

  String _getAppBarTitle(int index) {
    switch (index) {
      case 0: return 'GlitchZero';
      case 1: return 'Health Records';
      case 2: return 'AI Insights';
      case 3: return 'Profile';
      default: return 'GlitchZero';
    }
  }

  void _showNotifications(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;
    showModalBottomSheet(
      context: context,
      backgroundColor: Colors.transparent,
      builder: (context) => Container(
        decoration: BoxDecoration(
          color: colorScheme.surface,
          borderRadius: const BorderRadius.vertical(top: Radius.circular(32)),
        ),
        padding: const EdgeInsets.fromLTRB(24, 24, 24, 40),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Notifications',
                  style: GoogleFonts.plusJakartaSans(fontSize: 20, fontWeight: FontWeight.w800),
                ),
                IconButton(
                  icon: const Icon(Icons.close),
                  onPressed: () => Navigator.pop(context),
                ),
              ],
            ),
            const SizedBox(height: 16),
            _notificationItem(
              context,
              Icons.check_circle_outline,
              colorScheme.secondary,
              'Analysis Complete',
              'Your morning voice sample has been analyzed.',
            ),
            const SizedBox(height: 12),
            _notificationItem(
              context,
              Icons.calendar_today_outlined,
              colorScheme.primary,
              'Follow-up Reminder',
              'Dr. James Aris is expecting you today at 5 PM.',
            ),
          ],
        ),
      ),
    );
  }

  Widget _notificationItem(BuildContext context, IconData icon, Color color, String title, String subtitle) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Theme.of(context).brightness == Brightness.dark ? const Color(0xFF1A2228) : Colors.white,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: const Color(0xFFDAE4EB).withOpacity(0.1)),
      ),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(10),
            decoration: BoxDecoration(
              color: color.withOpacity(0.1),
              shape: BoxShape.circle,
            ),
            child: Icon(icon, color: color, size: 20),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14)),
                Text(subtitle, style: TextStyle(color: Theme.of(context).colorScheme.onSurfaceVariant, fontSize: 12)),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildDrawer(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;
    final auth = Provider.of<AppAuthProvider>(context, listen: false);
    final patientName = _patientData?['name'] ?? 'Health User';
    final patientId = auth.userId ?? "000";

    return Drawer(
      width: MediaQuery.of(context).size.width * 0.8,
      child: Container(
        color: colorScheme.surface,
        child: Column(
          children: [
            Container(
              padding: const EdgeInsets.fromLTRB(24, 80, 24, 40),
              width: double.infinity,
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  colors: [colorScheme.primary, const Color(0xFF004C5D)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const CircleAvatar(
                    radius: 32,
                    backgroundColor: Colors.white,
                    backgroundImage: NetworkImage('https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&auto=format&fit=crop&q=60'),
                  ),
                  const SizedBox(height: 16),
                  Text(
                    patientName,
                    style: GoogleFonts.plusJakartaSans(
                      color: Colors.white,
                      fontSize: 20,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  Text(
                    'GZ-$patientId • Patient',
                    style: GoogleFonts.manrope(
                      color: Colors.white.withOpacity(0.7),
                      fontSize: 14,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ],
              ),
            ),
            Expanded(
              child: ListView(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 20),
                children: [
                  _drawerItem(Icons.home_rounded, 'Home', 0),
                  _drawerItem(Icons.monitor_heart_rounded, 'Health Records', 1),
                  _drawerItem(Icons.analytics_rounded, 'Vocal Insights', 2),
                  _drawerItem(Icons.person_rounded, 'My Profile', 3),
                  const Padding(
                    padding: EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                    child: Divider(color: Color(0xFFDAE4EB)),
                  ),
                  _drawerLinkItem(Icons.settings_outlined, 'Settings', '/patient/settings'),
                  _drawerLinkItem(Icons.description_outlined, 'Terms and Conditions', '/patient/terms'),
                  _drawerLinkItem(Icons.privacy_tip_outlined, 'Privacy Policy', '/patient/privacy'),
                  _drawerLinkItem(Icons.help_outline_rounded, 'Help and Support', '/patient/help'),
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(24.0),
              child: ListTile(
                onTap: () async {
                  await auth.logout();
                  if (context.mounted) context.go('/');
                },
                leading: const Icon(Icons.logout_rounded, color: Color(0xFFAC3434)),
                title: Text(
                  'Sign Out',
                  style: GoogleFonts.manrope(
                    color: const Color(0xFFAC3434),
                    fontWeight: FontWeight.w700,
                  ),
                ),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                tileColor: const Color(0xFFAC3434).withOpacity(0.05),
              ),
            ),
            const SizedBox(height: 24),
          ],
        ),
      ),
    );
  }

  Widget _drawerItem(IconData icon, String title, int index) {
    final isSelected = _selectedIndex == index;
    final colorScheme = Theme.of(context).colorScheme;
    return ListTile(
      leading: Icon(icon, color: isSelected ? colorScheme.primary : const Color(0xFF576067)),
      title: Text(
        title,
        style: GoogleFonts.manrope(
          color: isSelected ? colorScheme.primary : const Color(0xFF576067),
          fontWeight: isSelected ? FontWeight.w800 : FontWeight.w600,
        ),
      ),
      selected: isSelected,
      onTap: () {
        Navigator.pop(context);
        _onItemTapped(index);
      },
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      selectedTileColor: colorScheme.primary.withOpacity(0.05),
    );
  }

  Widget _drawerLinkItem(IconData icon, String title, String route) {
    return ListTile(
      leading: Icon(icon, color: const Color(0xFF576067)),
      title: Text(
        title,
        style: GoogleFonts.manrope(
          color: const Color(0xFF576067),
          fontWeight: FontWeight.w600,
        ),
      ),
      onTap: () {
        Navigator.pop(context);
        context.push(route);
      },
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
    );
  }
}
