import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:amserp_mobile/main.dart';
import 'package:amserp_mobile/services/api_client.dart';

void main() {
  testWidgets('Renders login screen with Teacher and Guardian demo controls', (
    WidgetTester tester,
  ) async {
    SharedPreferences.setMockInitialValues({});
    await tester.pumpWidget(const AmserpMobileApp());
    await tester.pumpAndSettle();

    expect(find.text('AMSERP 2.0'), findsOneWidget);
    expect(find.text('Demo Teacher'), findsOneWidget);
    expect(find.text('Demo Guardian'), findsOneWidget);
  });

  test('UserSession separates Super Admin, Admin, Teacher, and Guardian strictly', () {
    const superAdmin = UserSession(
      token: 't1',
      userId: 'u1',
      orgId: 'o1',
      orgRole: 'SUPER_ADMIN',
      shortCode: 'local',
      phone: '+918888888888',
      email: 'super@localhost.local',
    );
    const admin = UserSession(
      token: 't2',
      userId: 'u2',
      orgId: 'o1',
      orgRole: 'ADMIN',
      shortCode: 'local',
      phone: '+919999999999',
      email: 'admin@localhost.local',
    );
    const teacher = UserSession(
      token: 't3',
      userId: 'u3',
      orgId: 'o1',
      orgRole: 'TEACHER',
      shortCode: 'local',
      phone: '+917777777777',
      email: 'teacher@localhost.local',
    );
    const guardian = UserSession(
      token: 't4',
      userId: 'u4',
      orgId: 'o1',
      orgRole: 'PARENT',
      shortCode: 'local',
      phone: '+916666666666',
      email: 'guardian@localhost.local',
    );

    expect(superAdmin.isSuperAdmin, isTrue);
    expect(superAdmin.isAdmin, isFalse);
    expect(superAdmin.isTeacher, isFalse);
    expect(superAdmin.isGuardian, isFalse);

    expect(admin.isAdmin, isTrue);
    expect(admin.isSuperAdmin, isFalse);
    expect(admin.isGuardian, isFalse);

    expect(teacher.isTeacher, isTrue);
    expect(teacher.isGuardian, isFalse);
    expect(teacher.isSuperAdmin, isFalse);

    expect(guardian.isGuardian, isTrue);
    expect(guardian.isTeacher, isFalse);
    expect(guardian.isAdmin, isFalse);
    expect(guardian.isSuperAdmin, isFalse);
  });
}
