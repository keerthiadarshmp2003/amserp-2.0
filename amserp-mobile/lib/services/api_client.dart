import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import '../config.dart';

class ApiException implements Exception {
  final String message;
  final int? statusCode;
  ApiException(this.message, [this.statusCode]);

  @override
  String toString() => message;
}

class UserSession {
  final String token;
  final String userId;
  final String orgId;
  final String orgRole;
  final String shortCode;
  final String phone;
  final String email;

  const UserSession({
    required this.token,
    required this.userId,
    required this.orgId,
    required this.orgRole,
    required this.shortCode,
    required this.phone,
    required this.email,
  });

  bool get isSuperAdmin => orgRole == 'SUPER_ADMIN';
  bool get isAdmin => orgRole == 'ADMIN' || orgRole == 'STAFF';
  bool get isTeacher => orgRole == 'TEACHER';
  bool get isGuardian => orgRole == 'PARENT';

  String get effectiveRoleLabel {
    if (isSuperAdmin) return 'Super Admin';
    if (isAdmin) return 'School Admin';
    if (isTeacher) return 'Teacher';
    if (isGuardian) return 'Guardian';
    return orgRole.isEmpty ? 'Restricted User' : orgRole;
  }

  Map<String, dynamic> toJson() => {
        'token': token,
        'userId': userId,
        'orgId': orgId,
        'orgRole': orgRole,
        'shortCode': shortCode,
        'phone': phone,
        'email': email,
      };

  factory UserSession.fromJson(Map<String, dynamic> json) => UserSession(
        token: json['token']?.toString() ?? '',
        userId: json['userId']?.toString() ?? '',
        orgId: json['orgId']?.toString() ?? '',
        orgRole: json['orgRole']?.toString() ?? '',
        shortCode: json['shortCode']?.toString() ?? AppConfig.defaultShortCode,
        phone: json['phone']?.toString() ?? '',
        email: json['email']?.toString() ?? '',
      );
}

class ApiClient {
  static const _sessionKey = 'amserp_user_session_v2';
  static UserSession? _cachedSession;

  static Future<UserSession?> getSavedSession() async {
    if (_cachedSession != null) return _cachedSession;
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_sessionKey);
    if (raw == null || raw.isEmpty) return null;
    try {
      final session = UserSession.fromJson(jsonDecode(raw));
      if (session.token.isEmpty) return null;
      _cachedSession = session;
      return session;
    } catch (_) {
      return null;
    }
  }

  static Future<void> saveSession(UserSession session) async {
    _cachedSession = session;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_sessionKey, jsonEncode(session.toJson()));
  }

  static Future<void> clearSession() async {
    _cachedSession = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_sessionKey);
  }

  static Map<String, String> _headers(String? token) => {
        'Content-Type': 'application/json',
        if (token != null && token.isNotEmpty) 'authorization': token,
      };

  static dynamic _parseResponse(http.Response res) {
    Map<String, dynamic> body;
    try {
      body = jsonDecode(res.body) as Map<String, dynamic>;
    } catch (_) {
      throw ApiException('Invalid server response (${res.statusCode})', res.statusCode);
    }
    if (res.statusCode >= 400 || body['success'] == false) {
      final meta = body['meta'];
      final msg = (meta is Map ? meta['message'] : null)?.toString() ??
          body['message']?.toString() ??
          'Request failed (${res.statusCode})';
      throw ApiException(msg, res.statusCode);
    }
    return body['data'];
  }

  static Future<UserSession> login({
    required String phone,
    required String password,
    required String shortCode,
  }) async {
    final uri = Uri.parse('${AppConfig.apiBaseUrl}/user/cms/login');
    final res = await http
        .post(
          uri,
          headers: _headers(null),
          body: jsonEncode({
            'pn': phone.trim(),
            'p': password,
            'sc': shortCode.trim().toLowerCase(),
            'ial': '1',
          }),
        )
        .timeout(const Duration(seconds: 20));

    final data = _parseResponse(res) as Map<String, dynamic>;
    final token = (data['token'] ?? data['t'] ?? '').toString();
    if (token.isEmpty) {
      throw ApiException('Authentication token was missing from server response.');
    }

    final orList = data['or'];
    final orgRoles = orList is List
        ? orList.map((e) => e.toString().trim().toUpperCase()).where((e) => e.isNotEmpty).toList()
        : (orList is String && orList.trim().isNotEmpty
            ? [orList.trim().toUpperCase()]
            : <String>[]);

    final user = (data['u'] as Map?) ?? {};
    final uRolesRaw = user['r'];
    final uRoles = uRolesRaw is List
        ? uRolesRaw.map((e) => e.toString().trim().toUpperCase()).where((e) => e.isNotEmpty).toList()
        : <String>[];

    String orgRole = '';
    if (uRoles.contains('SUPER_ADMIN') || orgRoles.contains('SUPER_ADMIN')) {
      orgRole = 'SUPER_ADMIN';
    } else if (uRoles.contains('ADMIN') || orgRoles.contains('ADMIN') || orgRoles.contains('STAFF')) {
      orgRole = 'ADMIN';
    } else if (orgRoles.contains('TEACHER') || uRoles.contains('TEACHER')) {
      orgRole = 'TEACHER';
    } else if (orgRoles.contains('PARENT') || uRoles.contains('PARENT')) {
      orgRole = 'PARENT';
    } else if (orgRoles.isNotEmpty) {
      orgRole = orgRoles.first;
    } else if (uRoles.isNotEmpty) {
      orgRole = uRoles.first;
    }

    final session = UserSession(
      token: token,
      userId: user['i']?.toString() ?? '',
      orgId: data['oi']?.toString() ?? '',
      orgRole: orgRole,
      shortCode: shortCode.trim().toLowerCase(),
      phone: user['pn']?.toString() ?? phone.trim(),
      email: user['e']?.toString() ?? '',
    );
    await saveSession(session);
    return session;
  }

  static Future<dynamic> get(String path, [Map<String, String>? query]) async {
    final session = await getSavedSession();
    final uri = Uri.parse('${AppConfig.apiBaseUrl}$path').replace(
      queryParameters: query?.map((k, v) => MapEntry(k, v)),
    );
    final res = await http
        .get(uri, headers: _headers(session?.token))
        .timeout(const Duration(seconds: 20));
    return _parseResponse(res);
  }

  static Future<dynamic> post(String path, Map<String, dynamic> payload) async {
    final session = await getSavedSession();
    final uri = Uri.parse('${AppConfig.apiBaseUrl}$path');
    final res = await http
        .post(uri, headers: _headers(session?.token), body: jsonEncode(payload))
        .timeout(const Duration(seconds: 20));
    return _parseResponse(res);
  }

  static Future<List<Map<String, dynamic>>> _getList(
    String path, [
    Map<String, String>? query,
  ]) async {
    final data = await get(path, query);
    if (data is List) {
      return data.map((e) => Map<String, dynamic>.from(e as Map)).toList();
    }
    return [];
  }

  // ---------------- TEACHER ENDPOINTS ----------------
  static Future<List<Map<String, dynamic>>> getAssignedClasses() =>
      _getList('/spark-sm/assigned-classes');

  static Future<List<Map<String, dynamic>>> getStudentsInDivision(String divisionId) =>
      _getList('/spark-sm/student-list', {'di': divisionId});

  static Future<List<Map<String, dynamic>>> getDivisionSubjects(String divisionId) =>
      _getList('/spark-sm/subjects', {'di': divisionId});

  static Future<List<Map<String, dynamic>>> getTeacherHomeworks(String divisionId) =>
      _getList('/diary/homework', {'di': divisionId});

  static Future<List<Map<String, dynamic>>> getTeacherClassworks(String divisionId) =>
      _getList('/diary/class-work', {'di': divisionId});

  static Future<List<Map<String, dynamic>>> getTeacherNotices({
    required String classId,
    required String divisionId,
  }) =>
      _getList('/diary/notice', {'ci': classId, 'di': divisionId});

  static Future<List<Map<String, dynamic>>> getTeacherAttendanceReport({
    required String divisionId,
    required String monthDate,
  }) =>
      _getList('/spark-sm/attendance-report', {'di': divisionId, 'd': monthDate});

  static Future<void> markAttendance({
    required String classId,
    required String divisionId,
    required String dateVal,
    required List<Map<String, dynamic>> studentEntries,
  }) async {
    await post('/spark-sm/mark-attendance', {
      'ci': classId,
      'di': divisionId,
      'd': dateVal,
      's': studentEntries,
    });
  }

  static Future<void> createHomework({
    required String title,
    required String description,
    required String subjectId,
    required String classId,
    required String divisionId,
    required String dueDate,
  }) async {
    await post('/diary/homework', {
      't': title,
      'd': description,
      's': subjectId,
      'at': 'DIVISION',
      'a': divisionId,
      'ci': classId,
      'di': divisionId,
      'dd': dueDate,
      'ia': true,
    });
  }

  static Future<void> createClasswork({
    required String title,
    required String description,
    required String subjectId,
    required String classId,
    required String divisionId,
  }) async {
    await post('/diary/class-work', {
      't': title,
      'd': description,
      's': subjectId,
      'at': 'DIVISION',
      'a': divisionId,
      'ci': classId,
      'di': divisionId,
      'ia': true,
    });
  }

  static Future<void> createNotice({
    required String title,
    required String message,
    required String priority,
    required String classId,
    required String divisionId,
  }) async {
    await post('/diary/notice', {
      'n': title,
      'm': message,
      'p': priority,
      'at': 'DIVISION',
      'a': divisionId,
      'ci': classId,
      'di': divisionId,
      'ia': true,
    });
  }

  // ---------------- GUARDIAN / PARENT ENDPOINTS ----------------
  static Future<List<Map<String, dynamic>>> getChildrenDashboard() =>
      _getList('/spark-sm/children/dashboard');

  static Future<Map<String, dynamic>> getChildDiary(String studentId) async {
    final data = await get('/spark-sm/child/diary', {'si': studentId});
    return data is Map ? Map<String, dynamic>.from(data) : {};
  }

  static Future<List<Map<String, dynamic>>> getChildHomeworks({
    required String studentId,
    required String divisionId,
  }) =>
      _getList('/spark-sm/child/homeworks', {'si': studentId, 'di': divisionId});

  static Future<List<Map<String, dynamic>>> getChildClassworks({
    required String studentId,
    required String divisionId,
  }) =>
      _getList('/spark-sm/child/classworks', {'si': studentId, 'di': divisionId});

  static Future<List<Map<String, dynamic>>> getChildNotices({
    required String studentId,
    required String classId,
    required String divisionId,
  }) =>
      _getList('/spark-sm/child/notices', {
        'si': studentId,
        'ci': classId,
        'di': divisionId,
      });

  static Future<List<Map<String, dynamic>>> getChildStudyMaterials({
    required String studentId,
    required String divisionId,
  }) =>
      _getList('/spark-sm/child/study-materials', {
        'si': studentId,
        'di': divisionId,
      });

  static Future<List<Map<String, dynamic>>> getChildAttendance({
    required String studentId,
    required String divisionId,
    required String monthStart,
  }) =>
      _getList('/spark-sm/student/attendance', {
        'si': studentId,
        'di': divisionId,
        'd': monthStart,
      });

  static Future<Map<String, dynamic>> getChildFeeSummary(String studentId) async {
    final data = await get('/spark-sm/child/fee', {'si': studentId});
    return data is Map ? Map<String, dynamic>.from(data) : {};
  }

  static Future<List<Map<String, dynamic>>> getChildReceipts(String studentId) =>
      _getList('/spark-sm/child/receipt/list', {'si': studentId});
}
