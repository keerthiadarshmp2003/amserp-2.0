import 'package:material_ui/material_ui.dart';
import '../config.dart';
import '../services/api_client.dart';

class TeacherShell extends StatefulWidget {
  final UserSession session;
  final VoidCallback onLogout;

  const TeacherShell({
    super.key,
    required this.session,
    required this.onLogout,
  });

  @override
  State<TeacherShell> createState() => _TeacherShellState();
}

class _TeacherShellState extends State<TeacherShell> {
  int _tabIndex = 0;
  bool _loading = true;
  String? _error;

  List<Map<String, dynamic>> _classes = [];
  Map<String, dynamic>? _selectedClass;
  List<Map<String, dynamic>> _students = [];
  List<Map<String, dynamic>> _subjects = [];
  List<Map<String, dynamic>> _homeworks = [];
  List<Map<String, dynamic>> _classworks = [];
  List<Map<String, dynamic>> _notices = [];

  final Map<String, String> _attendanceStatus = {}; // P, A, L
  DateTime _attendanceDate = DateTime.now();
  bool _submittingAttendance = false;
  int _diarySegment = 0; // 0: Homework, 1: Classwork, 2: Notices
  String _studentSearch = '';

  @override
  void initState() {
    super.initState();
    _loadInitial();
  }

  Future<void> _loadInitial() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final classes = await ApiClient.getAssignedClasses();
      _classes = classes;
      if (classes.isNotEmpty) {
        _selectedClass ??= classes.first;
        await _loadDivisionData(_selectedClass!);
      }
    } catch (e) {
      _error = e.toString();
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _loadDivisionData(Map<String, dynamic> cls) async {
    final ci = cls['ci']?.toString() ?? '';
    final di = cls['di']?.toString() ?? '';
    if (di.isEmpty) return;

    final results = await Future.wait([
      ApiClient.getStudentsInDivision(di),
      ApiClient.getDivisionSubjects(di),
      ApiClient.getTeacherHomeworks(di),
      ApiClient.getTeacherClassworks(di),
      ApiClient.getTeacherNotices(classId: ci, divisionId: di),
    ]);

    _students = results[0];
    _subjects = results[1];
    _homeworks = results[2];
    _classworks = results[3];
    _notices = results[4];

    for (final st in _students) {
      final si = st['si']?.toString() ?? '';
      if (si.isNotEmpty) {
        _attendanceStatus.putIfAbsent(si, () => 'P');
      }
    }
  }

  String _fmtDate(DateTime d) => d.toIso8601String().split('T').first;

  Future<void> _submitAttendance() async {
    final cls = _selectedClass;
    if (cls == null || _students.isEmpty) return;

    setState(() => _submittingAttendance = true);
    try {
      final entries = _students.map((st) {
        final si = st['si']?.toString() ?? '';
        final status = _attendanceStatus[si] ?? 'P';
        return {
          'si': si,
          'n': st['n']?.toString() ?? 'Student',
          'ip': status == 'P' || status == 'L',
          'il': status == 'L',
          'r': status == 'L' ? 'Late' : '',
        };
      }).toList();

      await ApiClient.markAttendance(
        classId: cls['ci'].toString(),
        divisionId: cls['di'].toString(),
        dateVal: _fmtDate(_attendanceDate),
        studentEntries: entries,
      );

      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Attendance saved for ${_fmtDate(_attendanceDate)}'),
          backgroundColor: AppConfig.primaryDark,
        ),
      );
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Failed: $e'), backgroundColor: AppConfig.accentRose),
      );
    } finally {
      if (mounted) setState(() => _submittingAttendance = false);
    }
  }

  void _openCreateSheet() {
    final cls = _selectedClass;
    if (cls == null) return;
    final ci = cls['ci']?.toString() ?? '';
    final di = cls['di']?.toString() ?? '';

    final titleCtrl = TextEditingController();
    final descCtrl = TextEditingController();
    String selectedSubject = _subjects.isNotEmpty ? _subjects.first['i'].toString() : '';
    String dueDate = _fmtDate(DateTime.now().add(const Duration(days: 2)));
    String priority = 'HIGH';
    bool saving = false;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setModal) {
          final isNotice = _diarySegment == 2;
          final isHomework = _diarySegment == 0;
          final label = isHomework ? 'New Homework' : (_diarySegment == 1 ? 'New Classwork' : 'New Notice');

          return Padding(
            padding: EdgeInsets.only(
              left: 20,
              right: 20,
              top: 20,
              bottom: MediaQuery.of(ctx).viewInsets.bottom + 20,
            ),
            child: SingleChildScrollView(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text(label, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
                  const SizedBox(height: 4),
                  Text(
                    'Class: ${cls['cn']} - ${cls['dn']}',
                    style: const TextStyle(fontSize: 13, color: Color(0xFF6B7280)),
                  ),
                  const SizedBox(height: 14),
                  if (!isNotice && _subjects.isNotEmpty) ...[
                    DropdownButtonFormField<String>(
                      initialValue: selectedSubject,
                      decoration: const InputDecoration(
                        labelText: 'Subject',
                        border: OutlineInputBorder(),
                      ),
                      items: _subjects
                          .map(
                            (s) => DropdownMenuItem<String>(
                              value: s['i'].toString(),
                              child: Text(s['n'].toString()),
                            ),
                          )
                          .toList(),
                      onChanged: (v) {
                        if (v != null) setModal(() => selectedSubject = v);
                      },
                    ),
                    const SizedBox(height: 12),
                  ],
                  if (isNotice) ...[
                    DropdownButtonFormField<String>(
                      initialValue: priority,
                      decoration: const InputDecoration(
                        labelText: 'Priority',
                        border: OutlineInputBorder(),
                      ),
                      items: const [
                        DropdownMenuItem(value: 'HIGH', child: Text('High')),
                        DropdownMenuItem(value: 'MEDIUM', child: Text('Medium')),
                        DropdownMenuItem(value: 'LOW', child: Text('Low')),
                      ],
                      onChanged: (v) {
                        if (v != null) setModal(() => priority = v);
                      },
                    ),
                    const SizedBox(height: 12),
                  ],
                  TextField(
                    controller: titleCtrl,
                    decoration: InputDecoration(
                      labelText: isNotice ? 'Notice Title' : 'Title',
                      border: const OutlineInputBorder(),
                    ),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: descCtrl,
                    maxLines: 3,
                    decoration: InputDecoration(
                      labelText: isNotice ? 'Message' : 'Description / Instructions',
                      border: const OutlineInputBorder(),
                    ),
                  ),
                  if (isHomework) ...[
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        const Icon(Icons.event_rounded, size: 18, color: AppConfig.primary),
                        const SizedBox(width: 8),
                        Text('Due Date: $dueDate', style: const TextStyle(fontWeight: FontWeight.w600)),
                        const Spacer(),
                        TextButton(
                          onPressed: () async {
                            final picked = await showDatePicker(
                              context: ctx,
                              initialDate: DateTime.now().add(const Duration(days: 2)),
                              firstDate: DateTime.now(),
                              lastDate: DateTime.now().add(const Duration(days: 120)),
                            );
                            if (picked != null) {
                              setModal(() => dueDate = _fmtDate(picked));
                            }
                          },
                          child: const Text('Change'),
                        ),
                      ],
                    ),
                  ],
                  const SizedBox(height: 16),
                  SizedBox(
                    height: 46,
                    child: FilledButton(
                      style: FilledButton.styleFrom(backgroundColor: AppConfig.primary),
                      onPressed: saving
                          ? null
                          : () async {
                              if (titleCtrl.text.trim().isEmpty || descCtrl.text.trim().isEmpty) {
                                return;
                              }
                              setModal(() => saving = true);
                              try {
                                if (isHomework) {
                                  await ApiClient.createHomework(
                                    title: titleCtrl.text.trim(),
                                    description: descCtrl.text.trim(),
                                    subjectId: selectedSubject,
                                    classId: ci,
                                    divisionId: di,
                                    dueDate: dueDate,
                                  );
                                } else if (_diarySegment == 1) {
                                  await ApiClient.createClasswork(
                                    title: titleCtrl.text.trim(),
                                    description: descCtrl.text.trim(),
                                    subjectId: selectedSubject,
                                    classId: ci,
                                    divisionId: di,
                                  );
                                } else {
                                  await ApiClient.createNotice(
                                    title: titleCtrl.text.trim(),
                                    message: descCtrl.text.trim(),
                                    priority: priority,
                                    classId: ci,
                                    divisionId: di,
                                  );
                                }
                                if (ctx.mounted) Navigator.pop(ctx);
                                await _loadInitial();
                              } catch (e) {
                                if (ctx.mounted) {
                                  ScaffoldMessenger.of(ctx).showSnackBar(
                                    SnackBar(
                                      content: Text('Error: $e'),
                                      backgroundColor: AppConfig.accentRose,
                                    ),
                                  );
                                }
                              } finally {
                                if (ctx.mounted) setModal(() => saving = false);
                              }
                            },
                      child: saving
                          ? const SizedBox(
                              height: 18,
                              width: 18,
                              child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                            )
                          : const Text('Publish'),
                    ),
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final classLabel = _selectedClass != null
        ? '${_selectedClass!['cn']} - ${_selectedClass!['dn']}'
        : 'Teacher Portal';

    return Scaffold(
      backgroundColor: AppConfig.surfaceBg,
      appBar: AppBar(
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('AMSERP Teacher', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
            Text(classLabel, style: const TextStyle(fontSize: 12, color: Colors.white70)),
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
      floatingActionButton: _tabIndex == 2 && _selectedClass != null
          ? FloatingActionButton.extended(
              backgroundColor: AppConfig.primary,
              foregroundColor: Colors.white,
              onPressed: _openCreateSheet,
              icon: const Icon(Icons.add_rounded),
              label: Text(
                _diarySegment == 0
                    ? 'Add Homework'
                    : (_diarySegment == 1 ? 'Add Classwork' : 'Add Notice'),
              ),
            )
          : null,
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: AppConfig.primary))
          : _error != null
              ? _ErrorBox(message: _error!, onRetry: _loadInitial)
              : IndexedStack(
                  index: _tabIndex,
                  children: [
                    _buildHomeTab(),
                    _buildAttendanceTab(),
                    _buildDiaryTab(),
                    _buildStudentsProfileTab(),
                  ],
                ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tabIndex,
        onDestinationSelected: (i) => setState(() => _tabIndex = i),
        indicatorColor: AppConfig.primary.withValues(alpha: 0.16),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.home_rounded), label: 'Home'),
          NavigationDestination(icon: Icon(Icons.fact_check_rounded), label: 'Attendance'),
          NavigationDestination(icon: Icon(Icons.menu_book_rounded), label: 'Diary'),
          NavigationDestination(icon: Icon(Icons.groups_rounded), label: 'Students'),
        ],
      ),
    );
  }

  Widget _buildHomeTab() {
    return RefreshIndicator(
      onRefresh: _loadInitial,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [AppConfig.primary, AppConfig.primaryDark],
              ),
              borderRadius: BorderRadius.circular(18),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('Assigned Class', style: TextStyle(color: Colors.white70, fontSize: 12)),
                const SizedBox(height: 4),
                Text(
                  _selectedClass != null
                      ? '${_selectedClass!['cn']} • Division ${_selectedClass!['dn']}'
                      : 'No division assigned yet',
                  style: const TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.w800),
                ),
                const SizedBox(height: 10),
                Wrap(
                  spacing: 8,
                  runSpacing: 6,
                  children: [
                    _BadgeChip(label: '${_students.length} Students'),
                    _BadgeChip(label: '${_subjects.length} Subjects'),
                    _BadgeChip(label: '${_notices.length} Notices'),
                  ],
                ),
              ],
            ),
          ),
          if (_classes.length > 1) ...[
            const SizedBox(height: 14),
            SizedBox(
              height: 40,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                itemCount: _classes.length,
                separatorBuilder: (_, _) => const SizedBox(width: 8),
                itemBuilder: (_, idx) {
                  final c = _classes[idx];
                  final selected = c['di'] == _selectedClass?['di'];
                  return ChoiceChip(
                    label: Text('${c['cn']} - ${c['dn']}'),
                    selected: selected,
                    onSelected: (_) async {
                      setState(() => _selectedClass = c);
                      await _loadDivisionData(c);
                      if (mounted) setState(() {});
                    },
                  );
                },
              ),
            ),
          ],
          const SizedBox(height: 18),
          const Text('Quick Actions', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
          const SizedBox(height: 10),
          GridView.count(
            crossAxisCount: 2,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            mainAxisSpacing: 10,
            crossAxisSpacing: 10,
            childAspectRatio: 1.55,
            children: [
              _ActionCard(
                icon: Icons.fact_check_rounded,
                color: AppConfig.primary,
                title: 'Mark Attendance',
                subtitle: 'Daily register',
                onTap: () => setState(() => _tabIndex = 1),
              ),
              _ActionCard(
                icon: Icons.assignment_rounded,
                color: AppConfig.accentBlue,
                title: 'Homework',
                subtitle: '${_homeworks.length} assigned',
                onTap: () => setState(() {
                  _diarySegment = 0;
                  _tabIndex = 2;
                }),
              ),
              _ActionCard(
                icon: Icons.edit_note_rounded,
                color: const Color(0xFF7C3AED),
                title: 'Classwork',
                subtitle: '${_classworks.length} entries',
                onTap: () => setState(() {
                  _diarySegment = 1;
                  _tabIndex = 2;
                }),
              ),
              _ActionCard(
                icon: Icons.campaign_rounded,
                color: AppConfig.accentAmber,
                title: 'Notices',
                subtitle: '${_notices.length} posted',
                onTap: () => setState(() {
                  _diarySegment = 2;
                  _tabIndex = 2;
                }),
              ),
            ],
          ),
          const SizedBox(height: 18),
          const Text('Recent Notices', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
          const SizedBox(height: 8),
          if (_notices.isEmpty)
            const _EmptyCard(text: 'No notices posted for this division yet.')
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

  Widget _buildAttendanceTab() {
    return Column(
      children: [
        Container(
          color: Colors.white,
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Date', style: TextStyle(fontSize: 12, color: Color(0xFF6B7280))),
                    Text(
                      _fmtDate(_attendanceDate),
                      style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                    ),
                  ],
                ),
              ),
              OutlinedButton.icon(
                onPressed: () async {
                  final picked = await showDatePicker(
                    context: context,
                    initialDate: _attendanceDate,
                    firstDate: DateTime.now().subtract(const Duration(days: 60)),
                    lastDate: DateTime.now(),
                  );
                  if (picked != null) setState(() => _attendanceDate = picked);
                },
                icon: const Icon(Icons.calendar_today_rounded, size: 16),
                label: const Text('Pick Date'),
              ),
              const SizedBox(width: 8),
              TextButton(
                onPressed: () {
                  setState(() {
                    for (final st in _students) {
                      _attendanceStatus[st['si'].toString()] = 'P';
                    }
                  });
                },
                child: const Text('All Present'),
              ),
            ],
          ),
        ),
        Expanded(
          child: _students.isEmpty
              ? const Center(child: Text('No students in this division.'))
              : ListView.builder(
                  padding: const EdgeInsets.all(14),
                  itemCount: _students.length,
                  itemBuilder: (_, idx) {
                    final st = _students[idx];
                    final si = st['si']?.toString() ?? '';
                    final status = _attendanceStatus[si] ?? 'P';
                    return Card(
                      margin: const EdgeInsets.only(bottom: 10),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                      child: Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                        child: Row(
                          children: [
                            CircleAvatar(
                              backgroundColor: AppConfig.primary.withValues(alpha: 0.14),
                              child: Text(
                                (st['rn'] ?? '${idx + 1}').toString(),
                                style: const TextStyle(
                                  color: AppConfig.primaryDark,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    st['n']?.toString() ?? 'Student',
                                    style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15),
                                  ),
                                  Text(
                                    'Reg: ${st['an'] ?? '-'}',
                                    style: const TextStyle(fontSize: 12, color: Color(0xFF6B7280)),
                                  ),
                                ],
                              ),
                            ),
                            SegmentedButton<String>(
                              showSelectedIcon: false,
                              segments: const [
                                ButtonSegment(value: 'P', label: Text('P')),
                                ButtonSegment(value: 'A', label: Text('A')),
                                ButtonSegment(value: 'L', label: Text('L')),
                              ],
                              selected: {status},
                              onSelectionChanged: (v) {
                                setState(() => _attendanceStatus[si] = v.first);
                              },
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
        ),
        if (_students.isNotEmpty)
          SafeArea(
            top: false,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(16, 4, 16, 12),
              child: SizedBox(
                width: double.infinity,
                height: 48,
                child: FilledButton.icon(
                  style: FilledButton.styleFrom(backgroundColor: AppConfig.primary),
                  onPressed: _submittingAttendance ? null : _submitAttendance,
                  icon: const Icon(Icons.save_rounded),
                  label: Text(_submittingAttendance ? 'Submitting...' : 'Submit Attendance'),
                ),
              ),
            ),
          ),
      ],
    );
  }

  Widget _buildDiaryTab() {
    final items = _diarySegment == 0
        ? _homeworks
        : (_diarySegment == 1 ? _classworks : _notices);

    return Column(
      children: [
        Container(
          color: Colors.white,
          padding: const EdgeInsets.all(12),
          width: double.infinity,
          child: SegmentedButton<int>(
            segments: const [
              ButtonSegment(value: 0, label: Text('Homework')),
              ButtonSegment(value: 1, label: Text('Classwork')),
              ButtonSegment(value: 2, label: Text('Notices')),
            ],
            selected: {_diarySegment},
            onSelectionChanged: (v) => setState(() => _diarySegment = v.first),
          ),
        ),
        Expanded(
          child: RefreshIndicator(
            onRefresh: _loadInitial,
            child: items.isEmpty
                ? ListView(
                    padding: const EdgeInsets.all(24),
                    children: const [_EmptyCard(text: 'Nothing published yet. Tap + Add below.')],
                  )
                : ListView.builder(
                    padding: const EdgeInsets.fromLTRB(14, 14, 14, 84),
                    itemCount: items.length,
                    itemBuilder: (_, idx) {
                      final item = items[idx];
                      final isNotice = _diarySegment == 2;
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
                                      isNotice
                                          ? 'Priority: ${item['p'] ?? 'NORMAL'}'
                                          : (item['s']?.toString() ?? 'Subject'),
                                      style: const TextStyle(
                                        fontSize: 12,
                                        fontWeight: FontWeight.w600,
                                        color: AppConfig.primaryDark,
                                      ),
                                    ),
                                  ),
                                  const Spacer(),
                                  if (item['d'] != null)
                                    Text(
                                      item['d'].toString().split('T').first,
                                      style: const TextStyle(fontSize: 12, color: Color(0xFF6B7280)),
                                    ),
                                ],
                              ),
                              const SizedBox(height: 8),
                              Text(
                                isNotice
                                    ? (item['m'] ?? item['t'] ?? '').toString()
                                    : (item['t'] ?? '').toString(),
                                style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                              ),
                              if (!isNotice && (item['de'] ?? '').toString().isNotEmpty) ...[
                                const SizedBox(height: 4),
                                Text(
                                  item['de'].toString(),
                                  style: const TextStyle(fontSize: 13, color: Color(0xFF4B5563)),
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

  Widget _buildStudentsProfileTab() {
    final filtered = _students.where((s) {
      if (_studentSearch.isEmpty) return true;
      final name = (s['n'] ?? '').toString().toLowerCase();
      final reg = (s['an'] ?? '').toString().toLowerCase();
      return name.contains(_studentSearch.toLowerCase()) ||
          reg.contains(_studentSearch.toLowerCase());
    }).toList();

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
                Row(
                  children: [
                    const CircleAvatar(
                      radius: 24,
                      backgroundColor: AppConfig.primary,
                      child: Icon(Icons.person_rounded, color: Colors.white),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            widget.session.email.isNotEmpty
                                ? widget.session.email
                                : widget.session.phone,
                            style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15),
                          ),
                          Text(
                            'Role: ${widget.session.orgRole} • School: ${widget.session.shortCode}',
                            style: const TextStyle(fontSize: 12, color: Color(0xFF6B7280)),
                          ),
                        ],
                      ),
                    ),
                    TextButton.icon(
                      onPressed: widget.onLogout,
                      icon: const Icon(Icons.logout_rounded, color: AppConfig.accentRose, size: 18),
                      label: const Text('Logout', style: TextStyle(color: AppConfig.accentRose)),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),
        TextField(
          onChanged: (v) => setState(() => _studentSearch = v),
          decoration: InputDecoration(
            hintText: 'Search students by name or reg no…',
            prefixIcon: const Icon(Icons.search_rounded),
            filled: true,
            fillColor: Colors.white,
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: BorderSide.none,
            ),
          ),
        ),
        const SizedBox(height: 12),
        Text(
          'Students (${filtered.length})',
          style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15),
        ),
        const SizedBox(height: 8),
        ...filtered.map(
          (st) => Card(
            margin: const EdgeInsets.only(bottom: 10),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
            child: ListTile(
              leading: CircleAvatar(
                backgroundColor: AppConfig.primary.withValues(alpha: 0.14),
                child: Text(
                  (st['rn'] ?? '#').toString(),
                  style: const TextStyle(color: AppConfig.primaryDark, fontWeight: FontWeight.w700),
                ),
              ),
              title: Text(st['n']?.toString() ?? '-', style: const TextStyle(fontWeight: FontWeight.w700)),
              subtitle: Text('Reg: ${st['an'] ?? '-'} • Guardian: ${st['gm'] ?? '-'}'),
            ),
          ),
        ),
      ],
    );
  }
}

class _BadgeChip extends StatelessWidget {
  final String label;
  const _BadgeChip({required this.label});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
      decoration: BoxDecoration(
        color: Colors.white24,
        borderRadius: BorderRadius.circular(20),
      ),
      child: Text(
        label,
        style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w600),
      ),
    );
  }
}

class _ActionCard extends StatelessWidget {
  final IconData icon;
  final Color color;
  final String title;
  final String subtitle;
  final VoidCallback onTap;

  const _ActionCard({
    required this.icon,
    required this.color,
    required this.title,
    required this.subtitle,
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
              CircleAvatar(
                radius: 18,
                backgroundColor: color.withValues(alpha: 0.14),
                child: Icon(icon, color: color, size: 20),
              ),
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
                  Text(subtitle, style: const TextStyle(fontSize: 12, color: Color(0xFF6B7280))),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _EmptyCard extends StatelessWidget {
  final String text;
  const _EmptyCard({required this.text});

  @override
  Widget build(BuildContext context) {
    return Card(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Center(
          child: Text(text, style: const TextStyle(color: Color(0xFF6B7280))),
        ),
      ),
    );
  }
}

class _ErrorBox extends StatelessWidget {
  final String message;
  final VoidCallback onRetry;
  const _ErrorBox({required this.message, required this.onRetry});

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.error_outline_rounded, size: 42, color: AppConfig.accentRose),
            const SizedBox(height: 10),
            Text(message, textAlign: TextAlign.center),
            const SizedBox(height: 14),
            FilledButton(onPressed: onRetry, child: const Text('Retry')),
          ],
        ),
      ),
    );
  }
}
