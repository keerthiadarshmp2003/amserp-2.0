import 'package:material_ui/material_ui.dart';
import '../config.dart';
import '../services/api_client.dart';

class GuardianShell extends StatefulWidget {
  final UserSession session;
  final VoidCallback onLogout;

  const GuardianShell({
    super.key,
    required this.session,
    required this.onLogout,
  });

  @override
  State<GuardianShell> createState() => _GuardianShellState();
}

class _GuardianShellState extends State<GuardianShell> {
  int _tabIndex = 0;
  bool _loading = true;
  String? _error;

  List<Map<String, dynamic>> _children = [];
  Map<String, dynamic>? _selectedChild;
  List<Map<String, dynamic>> _homeworks = [];
  List<Map<String, dynamic>> _classworks = [];
  List<Map<String, dynamic>> _notices = [];
  List<Map<String, dynamic>> _materials = [];
  List<Map<String, dynamic>> _attendance = [];
  Map<String, dynamic> _feeSummary = {};
  List<Map<String, dynamic>> _receipts = [];

  int _diarySegment = 0; // 0: Homework, 1: Classwork, 2: Notices, 3: Study Material
  DateTime _attendanceMonth = DateTime(DateTime.now().year, DateTime.now().month, 1);

  @override
  void initState() {
    super.initState();
    _loadInitial();
  }

  String _monthStartStr(DateTime d) =>
      '${d.year.toString().padLeft(4, '0')}-${d.month.toString().padLeft(2, '0')}-01';

  Future<void> _loadInitial() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final children = await ApiClient.getChildrenDashboard();
      _children = children;
      if (children.isNotEmpty) {
        _selectedChild ??= children.first;
        await _loadChildData(_selectedChild!);
      }
    } catch (e) {
      _error = e.toString();
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _loadChildData(Map<String, dynamic> child) async {
    final si = child['i']?.toString() ?? '';
    final ci = child['ci']?.toString() ?? '';
    final di = child['di']?.toString() ?? '';
    if (si.isEmpty) return;

    final results = await Future.wait([
      ApiClient.getChildHomeworks(studentId: si, divisionId: di),
      ApiClient.getChildClassworks(studentId: si, divisionId: di),
      ApiClient.getChildNotices(studentId: si, classId: ci, divisionId: di),
      ApiClient.getChildStudyMaterials(studentId: si, divisionId: di),
      ApiClient.getChildAttendance(
        studentId: si,
        divisionId: di,
        monthStart: _monthStartStr(_attendanceMonth),
      ),
      ApiClient.getChildFeeSummary(si),
      ApiClient.getChildReceipts(si),
    ]);

    _homeworks = results[0] as List<Map<String, dynamic>>;
    _classworks = results[1] as List<Map<String, dynamic>>;
    _notices = results[2] as List<Map<String, dynamic>>;
    _materials = results[3] as List<Map<String, dynamic>>;
    _attendance = results[4] as List<Map<String, dynamic>>;
    _feeSummary = results[5] as Map<String, dynamic>;
    _receipts = results[6] as List<Map<String, dynamic>>;
  }

  Future<void> _changeMonth(int delta) async {
    final next = DateTime(_attendanceMonth.year, _attendanceMonth.month + delta, 1);
    setState(() => _attendanceMonth = next);
    if (_selectedChild != null) {
      final si = _selectedChild!['i']?.toString() ?? '';
      final di = _selectedChild!['di']?.toString() ?? '';
      final rows = await ApiClient.getChildAttendance(
        studentId: si,
        divisionId: di,
        monthStart: _monthStartStr(next),
      );
      if (mounted) setState(() => _attendance = rows);
    }
  }

  @override
  Widget build(BuildContext context) {
    final childTitle = _selectedChild != null
        ? '${_selectedChild!['cn']} (${_selectedChild!['c']} - ${_selectedChild!['d']})'
        : 'Guardian Portal';

    return Scaffold(
      backgroundColor: AppConfig.surfaceBg,
      appBar: AppBar(
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('AMSERP Guardian', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
            Text(childTitle, style: const TextStyle(fontSize: 12, color: Colors.white70)),
          ],
        ),
        backgroundColor: AppConfig.primary,
        foregroundColor: Colors.white,
        elevation: 0,
        actions: [
          IconButton(
            tooltip: 'Refresh',
            onPressed: _loadInitial,
            icon: const Icon(Icons.refresh_rounded),
          ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: AppConfig.primary))
          : _error != null
              ? Center(
                  child: Padding(
                    padding: const EdgeInsets.all(24),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(Icons.error_outline, color: AppConfig.accentRose, size: 42),
                        const SizedBox(height: 10),
                        Text(_error!, textAlign: TextAlign.center),
                        const SizedBox(height: 12),
                        FilledButton(onPressed: _loadInitial, child: const Text('Retry')),
                      ],
                    ),
                  ),
                )
              : IndexedStack(
                  index: _tabIndex,
                  children: [
                    _buildHomeTab(),
                    _buildDiaryTab(),
                    _buildAttendanceTab(),
                    _buildFeesProfileTab(),
                  ],
                ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tabIndex,
        onDestinationSelected: (i) => setState(() => _tabIndex = i),
        indicatorColor: AppConfig.primary.withValues(alpha: 0.16),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.home_rounded), label: 'Home'),
          NavigationDestination(icon: Icon(Icons.menu_book_rounded), label: 'Diary'),
          NavigationDestination(icon: Icon(Icons.calendar_month_rounded), label: 'Attendance'),
          NavigationDestination(icon: Icon(Icons.account_balance_wallet_rounded), label: 'Fees & Info'),
        ],
      ),
    );
  }

  Widget _buildHomeTab() {
    final child = _selectedChild;
    final presentCount = _attendance.where((a) => a['ip'] == true).length;
    final totalAtt = _attendance.length;
    final attRate = totalAtt > 0 ? '${((presentCount * 100) / totalAtt).round()}%' : '--';
    final dueAmt = (_feeSummary['ua'] ?? 0).toString();

    return RefreshIndicator(
      onRefresh: _loadInitial,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          if (_children.length > 1) ...[
            SizedBox(
              height: 40,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                itemCount: _children.length,
                separatorBuilder: (_, _) => const SizedBox(width: 8),
                itemBuilder: (_, idx) {
                  final c = _children[idx];
                  return ChoiceChip(
                    label: Text(c['cn']?.toString() ?? 'Student'),
                    selected: c['i'] == child?['i'],
                    onSelected: (_) async {
                      setState(() => _selectedChild = c);
                      await _loadChildData(c);
                      if (mounted) setState(() {});
                    },
                  );
                },
              ),
            ),
            const SizedBox(height: 12),
          ],
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [AppConfig.primary, AppConfig.primaryDark],
              ),
              borderRadius: BorderRadius.circular(18),
            ),
            child: Row(
              children: [
                CircleAvatar(
                  radius: 28,
                  backgroundColor: Colors.white24,
                  child: Text(
                    (child?['cn']?.toString().isNotEmpty == true)
                        ? child!['cn'].toString()[0].toUpperCase()
                        : 'S',
                    style: const TextStyle(color: Colors.white, fontSize: 24, fontWeight: FontWeight.w800),
                  ),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        child?['cn']?.toString() ?? 'No linked student',
                        style: const TextStyle(color: Colors.white, fontSize: 19, fontWeight: FontWeight.w800),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        child != null
                            ? '${child['c']} • Div ${child['d']} • Roll ${child['r'] ?? '-'}'
                            : 'Contact school admin to link your ward.',
                        style: const TextStyle(color: Colors.white70, fontSize: 13),
                      ),
                      if (child?['rn'] != null)
                        Text(
                          'Reg No: ${child!['rn']}',
                          style: const TextStyle(color: Colors.white70, fontSize: 12),
                        ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          GridView.count(
            crossAxisCount: 2,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            crossAxisSpacing: 10,
            mainAxisSpacing: 10,
            childAspectRatio: 1.55,
            children: [
              _StatCard(
                icon: Icons.assignment_rounded,
                color: AppConfig.accentBlue,
                title: 'Homework',
                value: '${_homeworks.length}',
                onTap: () => setState(() {
                  _diarySegment = 0;
                  _tabIndex = 1;
                }),
              ),
              _StatCard(
                icon: Icons.edit_note_rounded,
                color: const Color(0xFF7C3AED),
                title: 'Classwork',
                value: '${_classworks.length}',
                onTap: () => setState(() {
                  _diarySegment = 1;
                  _tabIndex = 1;
                }),
              ),
              _StatCard(
                icon: Icons.calendar_month_rounded,
                color: AppConfig.primary,
                title: 'Attendance',
                value: attRate,
                onTap: () => setState(() => _tabIndex = 2),
              ),
              _StatCard(
                icon: Icons.account_balance_wallet_rounded,
                color: AppConfig.accentAmber,
                title: 'Fee Balance',
                value: '₹$dueAmt',
                onTap: () => setState(() => _tabIndex = 3),
              ),
            ],
          ),
          const SizedBox(height: 18),
          const Text('School Notices', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
          const SizedBox(height: 8),
          if (_notices.isEmpty)
            const Card(
              child: Padding(
                padding: EdgeInsets.all(18),
                child: Center(child: Text('No notices yet.', style: TextStyle(color: Color(0xFF6B7280)))),
              ),
            )
          else
            ..._notices.take(3).map(
                  (n) => Card(
                    margin: const EdgeInsets.only(bottom: 10),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                    child: ListTile(
                      leading: const CircleAvatar(
                        backgroundColor: Color(0xFFFEF3C7),
                        child: Icon(Icons.campaign_rounded, color: AppConfig.accentAmber),
                      ),
                      title: Text(
                        (n['m'] ?? n['t'] ?? 'Notice').toString(),
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14),
                      ),
                      subtitle: Text('Priority: ${n['p'] ?? 'NORMAL'}'),
                    ),
                  ),
                ),
        ],
      ),
    );
  }

  Widget _buildDiaryTab() {
    final items = _diarySegment == 0
        ? _homeworks
        : (_diarySegment == 1
            ? _classworks
            : (_diarySegment == 2 ? _notices : _materials));

    return Column(
      children: [
        Container(
          color: Colors.white,
          padding: const EdgeInsets.all(12),
          width: double.infinity,
          child: SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: SegmentedButton<int>(
              segments: const [
                ButtonSegment(value: 0, label: Text('Homework')),
                ButtonSegment(value: 1, label: Text('Classwork')),
                ButtonSegment(value: 2, label: Text('Notices')),
                ButtonSegment(value: 3, label: Text('Materials')),
              ],
              selected: {_diarySegment},
              onSelectionChanged: (v) => setState(() => _diarySegment = v.first),
            ),
          ),
        ),
        Expanded(
          child: RefreshIndicator(
            onRefresh: _loadInitial,
            child: items.isEmpty
                ? ListView(
                    padding: const EdgeInsets.all(24),
                    children: const [
                      Card(
                        child: Padding(
                          padding: EdgeInsets.all(20),
                          child: Center(
                            child: Text('No items available yet.', style: TextStyle(color: Color(0xFF6B7280))),
                          ),
                        ),
                      ),
                    ],
                  )
                : ListView.builder(
                    padding: const EdgeInsets.all(14),
                    itemCount: items.length,
                    itemBuilder: (_, idx) {
                      final item = items[idx];
                      final isNotice = _diarySegment == 2;
                      final title = isNotice
                          ? (item['m'] ?? item['t'] ?? 'Notice').toString()
                          : (item['t'] ?? 'Item').toString();
                      final desc = isNotice ? '' : (item['de'] ?? '').toString();
                      final tag = isNotice
                          ? 'Priority: ${item['p'] ?? 'NORMAL'}'
                          : (item['s']?.toString() ?? 'Subject');
                      final date = item['d']?.toString().split('T').first ?? '';

                      return Card(
                        margin: const EdgeInsets.only(bottom: 10),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                        child: Padding(
                          padding: const EdgeInsets.all(14),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                    decoration: BoxDecoration(
                                      color: AppConfig.primary.withValues(alpha: 0.12),
                                      borderRadius: BorderRadius.circular(20),
                                    ),
                                    child: Text(
                                      tag,
                                      style: const TextStyle(
                                        fontSize: 12,
                                        fontWeight: FontWeight.w600,
                                        color: AppConfig.primaryDark,
                                      ),
                                    ),
                                  ),
                                  const Spacer(),
                                  if (date.isNotEmpty)
                                    Text(
                                      date,
                                      style: const TextStyle(fontSize: 12, color: Color(0xFF6B7280)),
                                    ),
                                ],
                              ),
                              const SizedBox(height: 8),
                              Text(title, style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700)),
                              if (desc.isNotEmpty) ...[
                                const SizedBox(height: 4),
                                Text(desc, style: const TextStyle(fontSize: 13, color: Color(0xFF4B5563))),
                              ],
                              if (item['td'] is Map && (item['td']['n'] ?? '').toString().isNotEmpty) ...[
                                const SizedBox(height: 8),
                                Text(
                                  'By ${item['td']['n']}',
                                  style: const TextStyle(fontSize: 12, color: Color(0xFF6B7280)),
                                ),
                              ],
                            ],
                          ),
                        ),
                      );
                    },
                  ),
          ),
        ),
      ],
    );
  }

  Widget _buildAttendanceTab() {
    final present = _attendance.where((a) => a['ip'] == true && a['il'] != true).length;
    final lateCount = _attendance.where((a) => a['il'] == true).length;
    final absent = _attendance.where((a) => a['ip'] == false).length;

    return Column(
      children: [
        Container(
          color: Colors.white,
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              IconButton(
                onPressed: () => _changeMonth(-1),
                icon: const Icon(Icons.chevron_left_rounded),
              ),
              Text(
                '${_attendanceMonth.year}-${_attendanceMonth.month.toString().padLeft(2, '0')}',
                style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
              ),
              IconButton(
                onPressed: () => _changeMonth(1),
                icon: const Icon(Icons.chevron_right_rounded),
              ),
            ],
          ),
        ),
        Padding(
          padding: const EdgeInsets.fromLTRB(14, 12, 14, 6),
          child: Row(
            children: [
              _PillStat(label: 'Present: $present', color: AppConfig.primary),
              const SizedBox(width: 8),
              _PillStat(label: 'Late: $lateCount', color: AppConfig.accentAmber),
              const SizedBox(width: 8),
              _PillStat(label: 'Absent: $absent', color: AppConfig.accentRose),
            ],
          ),
        ),
        Expanded(
          child: _attendance.isEmpty
              ? const Center(child: Text('No attendance records for this month.'))
              : ListView.builder(
                  padding: const EdgeInsets.all(14),
                  itemCount: _attendance.length,
                  itemBuilder: (_, idx) {
                    final row = _attendance[idx];
                    final isPresent = row['ip'] == true;
                    final isLate = row['il'] == true;
                    final label = isLate ? 'Late' : (isPresent ? 'Present' : 'Absent');
                    final color = isLate
                        ? AppConfig.accentAmber
                        : (isPresent ? AppConfig.primary : AppConfig.accentRose);

                    return Card(
                      margin: const EdgeInsets.only(bottom: 8),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                      child: ListTile(
                        leading: Icon(
                          isPresent ? Icons.check_circle_rounded : Icons.cancel_rounded,
                          color: color,
                        ),
                        title: Text(row['d']?.toString() ?? '-', style: const TextStyle(fontWeight: FontWeight.w600)),
                        subtitle: (row['r'] ?? '').toString().isNotEmpty
                            ? Text(row['r'].toString())
                            : null,
                        trailing: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                          decoration: BoxDecoration(
                            color: color.withValues(alpha: 0.14),
                            borderRadius: BorderRadius.circular(20),
                          ),
                          child: Text(
                            label,
                            style: TextStyle(color: color, fontWeight: FontWeight.w700, fontSize: 12),
                          ),
                        ),
                      ),
                    );
                  },
                ),
        ),
      ],
    );
  }

  Widget _buildFeesProfileTab() {
    final child = _selectedChild;
    return ListView(
      padding: const EdgeInsets.all(14),
      children: [
        Card(
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('Fee Summary', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
                const SizedBox(height: 12),
                _KeyValRow('Total Fee', '₹${_feeSummary['ta'] ?? 0}'),
                _KeyValRow('Paid Amount', '₹${_feeSummary['pa'] ?? 0}'),
                _KeyValRow('Discount', '₹${_feeSummary['da'] ?? 0}'),
                _KeyValRow('Fine Due', '₹${_feeSummary['ufa'] ?? 0}'),
                const Divider(),
                _KeyValRow('Balance Due', '₹${_feeSummary['ua'] ?? 0}', bold: true),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),
        if (_receipts.isNotEmpty) ...[
          const Text('Payment Receipts', style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700)),
          const SizedBox(height: 8),
          ..._receipts.map(
            (r) => Card(
              margin: const EdgeInsets.only(bottom: 8),
              child: ListTile(
                leading: const Icon(Icons.receipt_long_rounded, color: AppConfig.primary),
                title: Text('Receipt #${r['rn'] ?? r['receiptNumber'] ?? '-'}'),
                subtitle: Text((r['pd'] ?? r['paymentDate'] ?? '').toString().split('T').first),
                trailing: Text('₹${r['a'] ?? r['amount'] ?? 0}',
                    style: const TextStyle(fontWeight: FontWeight.w700)),
              ),
            ),
          ),
          const SizedBox(height: 12),
        ],
        Card(
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('Student Details', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
                const SizedBox(height: 10),
                _KeyValRow('Name', child?['cn']?.toString() ?? '-'),
                _KeyValRow('Class / Division', '${child?['c'] ?? '-'} / ${child?['d'] ?? '-'}'),
                _KeyValRow('Roll No', child?['r']?.toString() ?? '-'),
                _KeyValRow('Reg No', child?['rn']?.toString() ?? '-'),
                _KeyValRow('Date of Birth', child?['dob']?.toString() ?? '-'),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),
        Card(
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          child: ListTile(
            leading: const CircleAvatar(
              backgroundColor: AppConfig.primary,
              child: Icon(Icons.person_rounded, color: Colors.white),
            ),
            title: Text(
              widget.session.email.isNotEmpty ? widget.session.email : widget.session.phone,
              style: const TextStyle(fontWeight: FontWeight.w700),
            ),
            subtitle: Text('Guardian • School: ${widget.session.shortCode}'),
            trailing: TextButton.icon(
              onPressed: widget.onLogout,
              icon: const Icon(Icons.logout_rounded, color: AppConfig.accentRose, size: 18),
              label: const Text('Logout', style: TextStyle(color: AppConfig.accentRose)),
            ),
          ),
        ),
      ],
    );
  }
}

class _StatCard extends StatelessWidget {
  final IconData icon;
  final Color color;
  final String title;
  final String value;
  final VoidCallback onTap;

  const _StatCard({
    required this.icon,
    required this.color,
    required this.title,
    required this.value,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: EdgeInsets.zero,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: InkWell(
        borderRadius: BorderRadius.circular(16),
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  CircleAvatar(
                    radius: 17,
                    backgroundColor: color.withValues(alpha: 0.14),
                    child: Icon(icon, color: color, size: 19),
                  ),
                  Text(value, style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: color)),
                ],
              ),
              Text(title, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
            ],
          ),
        ),
      ),
    );
  }
}

class _PillStat extends StatelessWidget {
  final String label;
  final Color color;
  const _PillStat({required this.label, required this.color});

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 8),
        decoration: BoxDecoration(
          color: color.withValues(alpha: 0.12),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Text(
          label,
          textAlign: TextAlign.center,
          style: TextStyle(color: color, fontWeight: FontWeight.w700, fontSize: 12),
        ),
      ),
    );
  }
}

class _KeyValRow extends StatelessWidget {
  final String k;
  final String v;
  final bool bold;
  const _KeyValRow(this.k, this.v, {this.bold = false});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(k, style: const TextStyle(color: Color(0xFF4B5563))),
          Text(
            v,
            style: TextStyle(
              fontWeight: bold ? FontWeight.w800 : FontWeight.w600,
              fontSize: bold ? 16 : 14,
            ),
          ),
        ],
      ),
    );
  }
}
