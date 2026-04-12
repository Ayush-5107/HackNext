import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_auth/firebase_auth.dart' hide AuthProvider;
import 'package:cloud_firestore/cloud_firestore.dart';
import 'services/notification_service.dart';

// Screens
import 'screens/landing_screen.dart';
import 'screens/auth/login_screen.dart';
import 'screens/auth/signup_screen.dart';
import 'screens/auth/onboarding_screen.dart';
import 'screens/patient/main_scaffold.dart';
import 'screens/patient/record_screen.dart';
import 'screens/patient/chat_screen.dart';
import 'screens/patient/chatbot_screen.dart';
import 'screens/patient/settings_screen.dart';
import 'screens/patient/sos_screen.dart';
import 'screens/doctor/doctor_main_scaffold.dart';
import 'screens/doctor/patient_detail_screen.dart';
import 'screens/doctor/doctor_chat_detail_screen.dart';

// Legal/Help Screens
class SimpleTextPage extends StatelessWidget {
  final String title;
  const SimpleTextPage({super.key, required this.title});
  
  String _getContent() {
    switch (title) {
      case 'Terms and Conditions':
        return '''
Welcome to GlitchZero. By using this application, you agree to our terms. 

1. Data Privacy: Your voice samples are processed locally and securely stored on our servers for health analysis using state-of-the-art encryption.

2. Medical Advice: This app provides vocal biomarker analysis and is not a replacement for professional medical diagnosis. Always consult with a qualified healthcare provider.

3. Usage: You must be at least 18 years old or have parental consent to use this application.

4. Limitations: AI analysis is probabilistic. While we use high-accuracy models, results should be interpreted as trends rather than absolute diagnoses.

5. Emergency: In case of a medical emergency, do not rely on the app. Use the SOS feature or call local emergency services immediately.
''';
      case 'Privacy Policy':
        return '''
Your privacy is our priority at GlitchZero.

1. Data Collection: We collect voice recordings (15 seconds), specified health conditions, age, and basic profile information solely for biomarker analysis.

2. Storage: Recordings are encrypted in transit and at rest. They are only accessible by you and your authorized healthcare provider.

3. Third Parties: We do not sell or share your biometric data with third-party advertisers. We use specialized medical AI clusters to process your data.

4. Deletion: You can request to delete your account and all associated biometric voice data at any time via the Settings menu.

5. HIPAA Compliance: We strive to follow the highest standards of medical data security and patient confidentiality.
''';
      case 'Help and Support':
        return '''
Need assistance with GlitchZero?

1. How to record: Navigate to the Home screen and tap "Record Voice". Hold the phone 6 inches from your mouth and read the prompt clearly for 15 seconds.

2. Understanding Scores: 
   - 80-100: Stable biomarkers.
   - 60-79: Moderate variations detected.
   - Below 60: Significant deviations; consultation recommended.

3. Connecting to Doctor: Provide your Patient ID (e.g., GZ-101) to your physician. They can then monitor your trends via the Doctor Portal.

4. Technical issues: If the app crashes or fails to record, ensure microphone permissions are granted in your phone settings.

Contact us at: support@glitchzero.ai
''';
      default:
        return 'Content for $title goes here...';
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    backgroundColor: Theme.of(context).scaffoldBackgroundColor,
    appBar: AppBar(
      title: Text(title, style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.bold)),
      backgroundColor: Colors.transparent,
      elevation: 0,
    ),
    body: Padding(
      padding: const EdgeInsets.all(24.0),
      child: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              _getContent(),
              style: GoogleFonts.manrope(fontSize: 16, color: Theme.of(context).colorScheme.onSurfaceVariant, height: 1.6),
            ),
            const SizedBox(height: 40),
            Center(
              child: Text(
                'GlitchZero v1.0.0 • Secure AI Health Monitoring',
                style: GoogleFonts.manrope(fontSize: 12, color: Colors.grey),
              ),
            ),
          ],
        ),
      ),
    ),
  );
}

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  // Initialize Firebase
  try {
    await Firebase.initializeApp();
  } catch (e) {
    debugPrint('Firebase initialization failed: $e');
  }
  
  // Initialize Notifications
  final notificationService = NotificationService();
  await notificationService.init();
  await notificationService.scheduleDailyReminder();

  final authProvider = AppAuthProvider();
  await authProvider.loadLoginStatus();

  final settingsProvider = SettingsProvider();
  await settingsProvider.loadSettings();
  
  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider.value(value: authProvider),
        ChangeNotifierProvider.value(value: settingsProvider),
        Provider.value(value: notificationService),
      ],
      child: const GlitchZeroApp(),
    ),
  );
}

class SettingsProvider extends ChangeNotifier {
  bool _isDarkMode = false;
  String _language = 'English (US)';
  String _emergencyContactName = '';
  String _emergencyContactPhone = '';

  bool get isDarkMode => _isDarkMode;
  String get language => _language;
  String get emergencyContactName => _emergencyContactName;
  String get emergencyContactPhone => _emergencyContactPhone;

  Future<void> loadSettings() async {
    final prefs = await SharedPreferences.getInstance();
    _isDarkMode = prefs.getBool('isDarkMode') ?? false;
    _language = prefs.getString('language') ?? 'English (US)';
    _emergencyContactName = prefs.getString('emergencyContactName') ?? '';
    _emergencyContactPhone = prefs.getString('emergencyContactPhone') ?? '';
    notifyListeners();
  }

  Future<void> toggleDarkMode(bool value) async {
    _isDarkMode = value;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool('isDarkMode', value);
    notifyListeners();
  }

  Future<void> setLanguage(String lang) async {
    _language = lang;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('language', lang);
    notifyListeners();
  }

  Future<void> updateEmergencyContact(String name, String phone) async {
    _emergencyContactName = name;
    _emergencyContactPhone = phone;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('emergencyContactName', name);
    await prefs.setString('emergencyContactPhone', phone);
    notifyListeners();
  }
}

class AppAuthProvider extends ChangeNotifier {
  bool _isLoggedIn = false;
  String _role = 'patient'; 
  int? _userId;
  String? _userName;
  String? _userEmail;
  User? _firebaseUser;
  bool _isSyncing = false;

  bool get isLoggedIn => _isLoggedIn;
  String get role => _role;
  int? get userId => _userId;
  String? get userName => _userName;
  String? get userEmail => _userEmail;
  User? get firebaseUser => _firebaseUser;
  bool get isSyncing => _isSyncing;

  AppAuthProvider() {
    FirebaseAuth.instance.authStateChanges().listen((User? user) {
      _firebaseUser = user;
      if (user == null) {
        _isLoggedIn = false;
        _userId = null;
        _userName = null;
        _userEmail = null;
        _isSyncing = false;
        notifyListeners();
      } else {
        _isLoggedIn = true;
        _userEmail = user.email;
        _userName = user.displayName;
        _syncWithFirestore(user.uid);
        // We notify inside _syncWithFirestore or after it starts
      }
    });
  }

  Future<void> _syncWithFirestore(String uid) async {
    _isSyncing = true;
    notifyListeners();
    
    try {
      final doc = await FirebaseFirestore.instance.collection('users').doc(uid).get();
      if (doc.exists) {
        final data = doc.data()!;
        _role = data['role'] ?? 'patient';
        _userId = data['medical_id'];
        _userName = data['name'] ?? _userName;
        
        final prefs = await SharedPreferences.getInstance();
        await prefs.setString('role', _role);
        if (_userId != null) await prefs.setInt('userId', _userId!);
      }
    } catch (e) {
      debugPrint('Firestore sync failed: $e');
    } finally {
      _isSyncing = false;
      notifyListeners();
    }
  }

  Future<void> loadLoginStatus() async {
    final prefs = await SharedPreferences.getInstance();
    _role = prefs.getString('role') ?? 'patient';
    _userId = prefs.getInt('userId');
    _firebaseUser = FirebaseAuth.instance.currentUser;
    _isLoggedIn = _firebaseUser != null;
    if (_firebaseUser != null) {
      _userName = _firebaseUser!.displayName;
      _userEmail = _firebaseUser!.email;
      _syncWithFirestore(_firebaseUser!.uid);
    }
    notifyListeners();
  }

  Future<void> login(String role, {int? id, String? name}) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool('isLoggedIn', true);
    await prefs.setString('role', role);
    if (id != null) await prefs.setInt('userId', id);
    
    _isLoggedIn = true;
    _role = role;
    _userId = id;
    _userName = name ?? _userName;
    notifyListeners();
  }

  Future<void> logout() async {
    await FirebaseAuth.instance.signOut();
    final prefs = await SharedPreferences.getInstance();
    await prefs.clear();
    
    _isLoggedIn = false;
    _role = 'patient';
    _userId = null;
    _userName = null;
    _userEmail = null;
    _firebaseUser = null;
    _isSyncing = false;
    notifyListeners();
  }
}

class GlitchZeroApp extends StatefulWidget {
  const GlitchZeroApp({super.key});

  @override
  State<GlitchZeroApp> createState() => _GlitchZeroAppState();
}

class _GlitchZeroAppState extends State<GlitchZeroApp> {
  late final GoRouter _router;

  @override
  void initState() {
    super.initState();
    final authProvider = Provider.of<AppAuthProvider>(context, listen: false);
    
    _router = GoRouter(
      initialLocation: '/',
      refreshListenable: authProvider,
      redirect: (context, state) {
        final auth = authProvider;
        final bool loggingIn = state.matchedLocation == '/login' || state.matchedLocation == '/' || state.matchedLocation == '/signup';
        
        if (!auth.isLoggedIn) {
          return loggingIn ? null : '/';
        }

        // Allow onboarding if logged in but no profile yet
        if (state.matchedLocation == '/onboarding') return null;

        if (loggingIn) {
          return auth.role == 'doctor' ? '/doctor/dashboard' : '/patient/dashboard';
        }

        return null;
      },
      routes: [
        GoRoute(path: '/', builder: (context, state) => const LandingScreen()),
        GoRoute(path: '/login', builder: (context, state) => const LoginScreen()),
        GoRoute(path: '/signup', builder: (context, state) => const SignupScreen()),
        GoRoute(
          path: '/onboarding', 
          builder: (context, state) {
            final extra = state.extra as Map<String, dynamic>?;
            return OnboardingScreen(
              initialName: extra?['name'],
              initialEmail: extra?['email'],
            );
          }
        ),
        
        // Patient Routes
        GoRoute(path: '/patient/dashboard', builder: (context, state) => const MainScaffold(initialIndex: 0)),
        GoRoute(path: '/patient/health', builder: (context, state) => const MainScaffold(initialIndex: 1)),
        GoRoute(path: '/patient/insights', builder: (context, state) => const MainScaffold(initialIndex: 2)),
        GoRoute(path: '/patient/profile', builder: (context, state) => const MainScaffold(initialIndex: 3)),
        
        GoRoute(path: '/patient/record', builder: (context, state) => const RecordVoiceScreen()),
        GoRoute(path: '/patient/chat', builder: (context, state) => const ChatScreen()),
        GoRoute(path: '/patient/chatbot', builder: (context, state) => const ChatbotScreen()),
        GoRoute(path: '/patient/settings', builder: (context, state) => const SettingsScreen()),
        GoRoute(path: '/patient/sos', builder: (context, state) => const SosScreen()),
        
        // Additional Sidebar Routes
        GoRoute(path: '/patient/terms', builder: (context, state) => const SimpleTextPage(title: 'Terms and Conditions')),
        GoRoute(path: '/patient/privacy', builder: (context, state) => const SimpleTextPage(title: 'Privacy Policy')),
        GoRoute(path: '/patient/help', builder: (context, state) => const SimpleTextPage(title: 'Help and Support')),
        
        // Doctor Routes
        GoRoute(path: '/doctor/dashboard', builder: (context, state) => const DoctorMainScaffold(initialIndex: 0)),
        GoRoute(path: '/doctor/patients', builder: (context, state) => const DoctorMainScaffold(initialIndex: 1)),
        GoRoute(path: '/doctor/chats', builder: (context, state) => const DoctorMainScaffold(initialIndex: 2)),
        GoRoute(path: '/doctor/profile', builder: (context, state) => const DoctorMainScaffold(initialIndex: 3)),
        
        GoRoute(
          path: '/doctor/patient/:id',
          builder: (context, state) => PatientDetailScreen(id: state.pathParameters['id']!),
        ),
        GoRoute(
          path: '/doctor/chat/:id',
          builder: (context, state) => DoctorChatDetailScreen(patient: state.extra as Map<String, dynamic>),
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    final settings = Provider.of<SettingsProvider>(context);

    return MaterialApp.router(
      title: 'GlitchZero Voice Diary',
      themeMode: settings.isDarkMode ? ThemeMode.dark : ThemeMode.light,
      theme: ThemeData(
        useMaterial3: true,
        scaffoldBackgroundColor: const Color(0xFFF6FAFE),
        colorScheme: const ColorScheme(
          brightness: Brightness.light,
          primary: Color(0xFF00687E),
          onPrimary: Color(0xFFF1FBFF),
          primaryContainer: Color(0xFF44D0F5),
          onPrimaryContainer: Color(0xFF002C37),
          secondary: Color(0xFF006B63),
          onSecondary: Color(0xFFE2FFF9),
          secondaryContainer: Color(0xFF84F5E8),
          onSecondaryContainer: Color(0xFF005C55),
          tertiary: Color(0xFF9F403A),
          onTertiary: Color(0xFFFFF7F6),
          tertiaryContainer: Color(0xFFFF9F96),
          onTertiaryContainer: Color(0xFF691916),
          surface: Color(0xFFF6FAFE),
          onSurface: Color(0xFF2A3439),
          surfaceVariant: Color(0xFFDAE4EB),
          onSurfaceVariant: Color(0xFF576067),
          outline: Color(0xFF727C82),
          error: Color(0xFFAC3434),
          onError: Color(0xFFFFF7F6),
        ),
        textTheme: GoogleFonts.manropeTextTheme().copyWith(
          displayLarge: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800, color: const Color(0xFF2A3439)),
          displayMedium: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800, color: const Color(0xFF2A3439)),
          displaySmall: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800, color: const Color(0xFF2A3439)),
          headlineLarge: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w700, color: const Color(0xFF00687E)),
          headlineMedium: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w700, color: const Color(0xFF00687E)),
          headlineSmall: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w700, color: const Color(0xFF00687E)),
          titleLarge: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w700, color: const Color(0xFF2A3439)),
          titleMedium: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w600, color: const Color(0xFF2A3439)),
          titleSmall: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w600, color: const Color(0xFF2A3439)),
          bodyLarge: GoogleFonts.manrope(fontWeight: FontWeight.w500, color: const Color(0xFF2A3439)),
          bodyMedium: GoogleFonts.manrope(color: const Color(0xFF576067)),
          labelLarge: GoogleFonts.manrope(fontWeight: FontWeight.w700, color: const Color(0xFF00687E)),
        ),
        appBarTheme: const AppBarTheme(
          backgroundColor: Color(0xFFF6FAFE),
          elevation: 0,
          centerTitle: false,
          iconTheme: IconThemeData(color: Color(0xFF00687E)),
          titleTextStyle: TextStyle(
            color: Color(0xFF00687E),
            fontSize: 20,
            fontWeight: FontWeight.bold,
            fontFamily: 'Plus Jakarta Sans',
          ),
        ),
        drawerTheme: const DrawerThemeData(
          backgroundColor: Color(0xFFF6FAFE),
        ),
      ),
      darkTheme: ThemeData(
        useMaterial3: true,
        scaffoldBackgroundColor: const Color(0xFF0A1218),
        colorScheme: const ColorScheme(
          brightness: Brightness.dark,
          primary: Color(0xFF44D0F5),
          onPrimary: Color(0xFF002C37),
          primaryContainer: Color(0xFF00687E),
          onPrimaryContainer: Color(0xFFF1FBFF),
          secondary: Color(0xFF84F5E8),
          onSecondary: Color(0xFF005C55),
          secondaryContainer: Color(0xFF006B63),
          onSecondaryContainer: Color(0xFFE2FFF9),
          tertiary: Color(0xFFFF9F96),
          onTertiary: Color(0xFF691916),
          tertiaryContainer: Color(0xFF9F403A),
          onTertiaryContainer: Color(0xFFFFF7F6),
          surface: Color(0xFF0A1218),
          onSurface: Color(0xFFE2EBF1),
          surfaceVariant: Color(0xFF2A3439),
          onSurfaceVariant: Color(0xFF9DA7AE),
          outline: Color(0xFF576067),
          error: Color(0xFFAC3434),
          onError: Color(0xFFFFF7F6),
        ),
        textTheme: GoogleFonts.manropeTextTheme(ThemeData.dark().textTheme).copyWith(
          displayLarge: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800, color: const Color(0xFFE2EBF1)),
          displayMedium: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800, color: const Color(0xFFE2EBF1)),
          displaySmall: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800, color: const Color(0xFFE2EBF1)),
          headlineLarge: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w700, color: const Color(0xFF44D0F5)),
          headlineMedium: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w700, color: const Color(0xFF44D0F5)),
          headlineSmall: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w700, color: const Color(0xFF44D0F5)),
          titleLarge: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w700, color: const Color(0xFFE2EBF1)),
          titleMedium: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w600, color: const Color(0xFFE2EBF1)),
          titleSmall: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w600, color: const Color(0xFFE2EBF1)),
          bodyLarge: GoogleFonts.manrope(fontWeight: FontWeight.w500, color: const Color(0xFFE2EBF1)),
          bodyMedium: GoogleFonts.manrope(color: const Color(0xFF9DA7AE)),
          labelLarge: GoogleFonts.manrope(fontWeight: FontWeight.w700, color: const Color(0xFF44D0F5)),
        ),
        appBarTheme: const AppBarTheme(
          backgroundColor: Color(0xFF0A1218),
          elevation: 0,
          centerTitle: false,
          iconTheme: IconThemeData(color: Color(0xFF44D0F5)),
          titleTextStyle: TextStyle(
            color: Color(0xFF44D0F5),
            fontSize: 20,
            fontWeight: FontWeight.bold,
            fontFamily: 'Plus Jakarta Sans',
          ),
        ),
        drawerTheme: const DrawerThemeData(
          backgroundColor: Color(0xFF0A1218),
        ),
      ),
      routerConfig: _router,
      debugShowCheckedModeBanner: false,
    );
  }
}
