import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:amserp_mobile/main.dart';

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
}
