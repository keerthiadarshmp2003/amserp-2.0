import 'package:material_ui/material_ui.dart';
import 'config.dart';
import 'services/api_client.dart';
import 'screens/login_screen.dart';
import 'screens/teacher_shell.dart';
import 'screens/guardian_shell.dart';

void main() {
  runApp(const AmserpMobileApp());
}

class AmserpMobileApp extends StatelessWidget {
  const AmserpMobileApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'AMSERP 2.0',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(seedColor: AppConfig.primary),
        scaffoldBackgroundColor: AppConfig.surfaceBg,
      ),
      home: const _RootGate(),
    );
  }
}

class _RootGate extends StatefulWidget {
  const _RootGate();

  @override
  State<_RootGate> createState() => _RootGateState();
}

class _RootGateState extends State<_RootGate> {
  UserSession? _session;
  bool _checking = true;

  @override
  void initState() {
    super.initState();
    _restore();
  }

  Future<void> _restore() async {
    final s = await ApiClient.getSavedSession();
    if (!mounted) return;
    setState(() {
      _session = s;
      _checking = false;
    });
  }

  Future<void> _logout() async {
    await ApiClient.clearSession();
    if (!mounted) return;
    setState(() => _session = null);
  }

  @override
  Widget build(BuildContext context) {
    if (_checking) {
      return const Scaffold(
        body: Center(child: CircularProgressIndicator(color: AppConfig.primary)),
      );
    }

    final session = _session;
    if (session == null) {
      return LoginScreen(
        onLoginSuccess: (s) => setState(() => _session = s),
      );
    }

    if (session.isTeacher) {
      return TeacherShell(session: session, onLogout: _logout);
    }

    if (session.isGuardian) {
      return GuardianShell(session: session, onLogout: _logout);
    }

    final isSuper = session.isSuperAdmin;
    final isAdmin = session.isAdmin;

    return Scaffold(
      appBar: AppBar(
        title: const Text('AMSERP 2.0'),
        backgroundColor: AppConfig.primary,
        foregroundColor: Colors.white,
      ),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Card(
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
            child: Padding(
              padding: const EdgeInsets.all(22),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(
                    isSuper
                        ? Icons.shield_rounded
                        : (isAdmin ? Icons.admin_panel_settings_rounded : Icons.lock_outline_rounded),
                    size: 48,
                    color: AppConfig.primary,
                  ),
                  const SizedBox(height: 12),
                  Text(
                    'Signed in as ${session.effectiveRoleLabel}',
                    style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    isSuper || isAdmin
                        ? 'This native mobile app is exclusively for Teachers and Guardians. ${session.effectiveRoleLabel} management runs on the Web CMS (${AppConfig.webAdminUrl}).'
                        : 'Your account role (${session.effectiveRoleLabel}) does not have Teacher or Guardian mobile permissions.',
                    textAlign: TextAlign.center,
                    style: const TextStyle(color: Color(0xFF4B5563)),
                  ),
                  const SizedBox(height: 18),
                  SizedBox(
                    width: double.infinity,
                    child: FilledButton.icon(
                      style: FilledButton.styleFrom(backgroundColor: AppConfig.primary),
                      onPressed: _logout,
                      icon: const Icon(Icons.switch_account_rounded),
                      label: const Text('Switch to Teacher / Guardian Account'),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
