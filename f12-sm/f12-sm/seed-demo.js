const bcrypt = require('bcryptjs');
const crypto = require('crypto');

/**
 * Idempotently seeds synthetic demo data for an isolated demo/local database.
 * Uses $setOnInsert so existing records are never overwritten.
 */
async function seedDemoData(db) {
  const now = new Date();
  const passwordHash = bcrypt.hashSync('LocalTest123', bcrypt.genSaltSync(10));

  // 1. Seed clearly identifiable Local Demo School organization
  const orgId = '11111111-1111-4111-8111-111111111111';
  await db.collection('organizations').updateOne(
    { shortCode: 'local', deletedDate: null },
    {
      $setOnInsert: {
        id: orgId,
        name: 'Local Demo School',
        description: 'Isolated local development school',
        regNo: 'LOCAL-REG-001',
        shortCode: 'local',
        email: 'school@localhost.local',
        phone: '+919999999999',
        timezone: 'Asia/Kolkata',
        status: 'ACTIVE',
        module: ['school'],
        settings: [{ key: 'instance_id', value: 'local-mock-instance' }],
        createdDate: now,
        createdBy: 'local-seed',
        deletedDate: null,
      },
    },
    { upsert: true }
  );

  const orgDoc = await db.collection('organizations').findOne({ shortCode: 'local', deletedDate: null });

  // 2. Seed synthetic demo users
  const users = [
    {
      id: '22222222-2222-4222-8222-222222222221',
      name: 'Local School Admin',
      firstName: 'Local',
      lastName: 'Admin',
      phoneNumber: '+919999999999',
      mobile: '9999999999',
      email: 'local.admin@localhost.local',
      password: passwordHash,
      roles: ['ADMIN'],
      isActive: true,
      isLoggedIn: false,
      createdDate: now,
      deletedDate: null,
    },
    {
      id: '22222222-2222-4222-8222-222222222222',
      name: 'Local Super Admin',
      firstName: 'Super',
      lastName: 'Admin',
      phoneNumber: '+918888888888',
      mobile: '8888888888',
      email: 'local.superadmin@localhost.local',
      password: passwordHash,
      roles: ['SUPER_ADMIN'],
      isActive: true,
      isLoggedIn: false,
      createdDate: now,
      deletedDate: null,
    },
    {
      id: '22222222-2222-4222-8222-222222222223',
      name: 'Local Teacher',
      firstName: 'Local',
      lastName: 'Teacher',
      phoneNumber: '+917777777777',
      mobile: '7777777777',
      email: 'local.teacher@localhost.local',
      password: passwordHash,
      roles: ['USER'],
      isActive: true,
      isLoggedIn: false,
      createdDate: now,
      deletedDate: null,
    },
    {
      id: '22222222-2222-4222-8222-222222222224',
      name: 'Local Guardian',
      firstName: 'Local',
      lastName: 'Guardian',
      phoneNumber: '+916666666666',
      mobile: '6666666666',
      email: 'local.guardian@localhost.local',
      password: passwordHash,
      roles: ['USER'],
      isActive: true,
      isLoggedIn: false,
      createdDate: now,
      deletedDate: null,
    },
  ];

  for (const u of users) {
    await db.collection('users').updateOne(
      { phoneNumber: u.phoneNumber },
      { $setOnInsert: u },
      { upsert: true }
    );
  }

  const adminUser = await db.collection('users').findOne({ phoneNumber: '+919999999999' });
  const superAdminUser = await db.collection('users').findOne({ phoneNumber: '+918888888888' });
  const teacherUser = await db.collection('users').findOne({ phoneNumber: '+917777777777' });
  const guardianUser = await db.collection('users').findOne({ phoneNumber: '+916666666666' });

  // 3. OrganizationMemberLinks
  const links = [
    { user: adminUser, role: ['ADMIN'], uId: 'LOC001' },
    { user: superAdminUser, role: ['SUPER_ADMIN'], uId: 'SUP001' },
    { user: teacherUser, role: ['TEACHER'], uId: 'LOC002' },
    { user: guardianUser, role: ['PARENT'], uId: 'LOC003' },
  ];
  for (const l of links) {
    await db.collection('organizationmemberlinks').updateOne(
      { orgId: orgDoc.id, user: l.user._id, deletedDate: null },
      {
        $setOnInsert: {
          id: crypto.randomUUID(),
          orgId: orgDoc.id,
          user: l.user._id,
          uId: l.uId,
          role: l.role,
          status: 'ACTIVE',
          isActive: true,
          requestStatus: 'ACCEPTED',
          createdDate: now,
          createdBy: adminUser.id,
          deletedDate: null,
        },
      },
      { upsert: true }
    );
  }

  // 4. Active Academic Year
  const academicId = '33333333-3333-4333-8333-333333333331';
  await db.collection('academics').updateOne(
    { orgId: orgDoc.id, name: '2026-2027', deletedDate: null },
    {
      $setOnInsert: {
        id: academicId,
        orgId: orgDoc.id,
        name: '2026-2027',
        isActive: true,
        startDate: new Date('2026-06-01T00:00:00.000Z'),
        endDate: new Date('2027-03-31T00:00:00.000Z'),
        startYear: '2026',
        endYear: '2027',
        startMonth: '06',
        endMonth: '03',
        createdBy: adminUser.id,
        createdDate: now,
        lastUpdatedDate: now,
        deletedDate: null,
      },
    },
    { upsert: true }
  );
  const academicDoc = await db.collection('academics').findOne({ orgId: orgDoc.id, name: '2026-2027', deletedDate: null });

  // 5. Sample Class & Division
  const classId = '44444444-4444-4444-8444-444444444441';
  await db.collection('classes').updateOne(
    { orgId: orgDoc.id, name: 'Grade 1', deletedDate: null },
    {
      $setOnInsert: {
        id: classId,
        orgId: orgDoc.id,
        academicId: academicDoc.id,
        academic: academicDoc._id,
        name: 'Grade 1',
        code: 'G1',
        isActive: true,
        minAttendance: '75',
        totalWorkingDays: '200',
        syllabus: 'CBSE',
        createdBy: adminUser.id,
        createdDate: now,
        lastUpdatedDate: now,
        deletedDate: null,
      },
    },
    { upsert: true }
  );
  const classDoc = await db.collection('classes').findOne({ orgId: orgDoc.id, name: 'Grade 1', deletedDate: null });

  const divisionId = '55555555-5555-4555-8555-555555555551';
  await db.collection('divisions').updateOne(
    { orgId: orgDoc.id, classId: classDoc.id, name: 'A', deletedDate: null },
    {
      $setOnInsert: {
        id: divisionId,
        orgId: orgDoc.id,
        classId: classDoc.id,
        class: classDoc._id,
        name: 'A',
        maxNumberStudents: 40,
        teacher: teacherUser._id,
        teacherId: teacherUser.id,
        isActive: true,
        studentCount: 1,
        createdBy: adminUser.id,
        createdDate: now,
        lastUpdatedDate: now,
        deletedDate: null,
      },
    },
    { upsert: true }
  );
  const divDoc = await db.collection('divisions').findOne({ orgId: orgDoc.id, classId: classDoc.id, name: 'A', deletedDate: null });

  // 6. Sample Student
  const studentId = '66666666-6666-4666-8666-666666666661';
  await db.collection('students').updateOne(
    { orgId: orgDoc.id, uniqueId: 'LOCAL-STU-001', deletedDate: null },
    {
      $setOnInsert: {
        id: studentId,
        orgId: orgDoc.id,
        parent: guardianUser._id,
        parentId: guardianUser.id,
        class: classDoc._id,
        classId: classDoc.id,
        division: divDoc._id,
        divisionId: divDoc.id,
        academicYear: academicDoc._id,
        academicYearId: academicDoc.id,
        uniqueId: 'LOCAL-STU-001',
        regNo: 'REG-2026-001',
        joiningDate: now,
        firstName: 'Aarav',
        lastName: 'Demo',
        dob: '2019-05-15',
        dobDate: '05-15',
        gender: 'Male',
        blood: 'O+',
        rollNo: '1',
        aadhar: '000000000001',
        guardianName: 'Local Guardian',
        guardianPhone: '+916666666666',
        isActive: true,
        isWithdraw: false,
        isArchived: false,
        createdBy: adminUser.id,
        createdDate: now,
        deletedDate: null,
      },
    },
    { upsert: true }
  );
  const studentDoc = await db.collection('students').findOne({ orgId: orgDoc.id, uniqueId: 'LOCAL-STU-001', deletedDate: null });

  // 7. Subjects & Division-Subject-Teacher Links (for Teacher Mobile App)
  const mathId = '77777777-7777-4777-8777-777777777771';
  const engId = '77777777-7777-4777-8777-777777777772';
  for (const s of [
    { id: mathId, name: 'Mathematics', code: 'MATH101' },
    { id: engId, name: 'English', code: 'ENG101' },
  ]) {
    await db.collection('subjects').updateOne(
      { orgId: orgDoc.id, code: s.code, deletedDate: null },
      {
        $setOnInsert: {
          id: s.id,
          orgId: orgDoc.id,
          name: s.name,
          code: s.code,
          isActive: true,
          createdBy: adminUser.id,
          createdDate: now,
          deletedDate: null,
        },
      },
      { upsert: true }
    );
  }
  const mathDoc = await db.collection('subjects').findOne({ orgId: orgDoc.id, code: 'MATH101', deletedDate: null });

  await db.collection('divisionsubjectteacherlinks').updateOne(
    { orgId: orgDoc.id, divisionId: divDoc.id, teacherId: teacherUser.id, deletedDate: null },
    {
      $setOnInsert: {
        id: '88888888-8888-4888-8888-888888888881',
        orgId: orgDoc.id,
        academicId: academicDoc.id,
        academic: academicDoc._id,
        classId: classDoc.id,
        class: classDoc._id,
        divisionId: divDoc.id,
        division: divDoc._id,
        subjectId: `${mathId},${engId}`,
        teacherId: teacherUser.id,
        teacher: teacherUser._id,
        createdBy: adminUser.id,
        createdDate: now,
        deletedDate: null,
      },
    },
    { upsert: true }
  );

  // 8. Sample Notice, Homework, Classwork & Attendance (for Teacher & Guardian Mobile Views)
  await db.collection('notices').updateOne(
    { orgId: orgDoc.id, id: '99999999-9999-4999-8999-999999999991' },
    {
      $setOnInsert: {
        id: '99999999-9999-4999-8999-999999999991',
        orgId: orgDoc.id,
        academicYearId: academicDoc.id,
        name: 'Welcome to Term 2026-27',
        message: 'Classes for Grade 1 - A run Mon to Fri, 9:00 AM to 3:00 PM.',
        priority: 'HIGH',
        isActive: true,
        isPublic: true,
        reference: 'DIVISION',
        classId: classDoc.id,
        divisionId: divDoc.id,
        teacher: teacherUser._id,
        createdBy: teacherUser.id,
        createdDate: now,
        deletedDate: null,
      },
    },
    { upsert: true }
  );

  const hwId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1';
  await db.collection('homeworks').updateOne(
    { orgId: orgDoc.id, id: hwId },
    {
      $setOnInsert: {
        id: hwId,
        orgId: orgDoc.id,
        academicYearId: academicDoc.id,
        title: 'Numbers 1 to 50 Practice',
        description: 'Complete worksheet exercises 1 to 10 in your Maths notebook.',
        subjectId: mathDoc.id,
        subject: mathDoc._id,
        dueDate: new Date(now.getTime() + 2 * 86400000).toISOString().slice(0, 10),
        teacher: teacherUser._id,
        reference: 'DIVISION',
        classId: classDoc.id,
        divisionId: divDoc.id,
        isActive: true,
        createdBy: teacherUser.id,
        createdDate: now,
        deletedDate: null,
      },
    },
    { upsert: true }
  );
  const hwDoc = await db.collection('homeworks').findOne({ orgId: orgDoc.id, id: hwId });

  await db.collection('homeworkstudentlinks').updateOne(
    { orgId: orgDoc.id, homeworkId: hwDoc.id, studentId: studentDoc.id },
    {
      $setOnInsert: {
        id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2',
        orgId: orgDoc.id,
        homeworkId: hwDoc.id,
        homework: hwDoc._id,
        subjectId: mathDoc.id,
        subject: mathDoc._id,
        studentId: studentDoc.id,
        student: studentDoc._id,
        classId: classDoc.id,
        divisionId: divDoc.id,
        dueDate: hwDoc.dueDate,
        isCompleted: false,
        addedBy: teacherUser._id,
        createdBy: teacherUser.id,
        createdDate: now,
        deletedDate: null,
      },
    },
    { upsert: true }
  );

  const cwId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1';
  await db.collection('classworks').updateOne(
    { orgId: orgDoc.id, id: cwId },
    {
      $setOnInsert: {
        id: cwId,
        orgId: orgDoc.id,
        academicYearId: academicDoc.id,
        title: 'Addition & Place Value Intro',
        description: 'Practiced single-digit addition tables on the board.',
        subjectId: mathDoc.id,
        subject: mathDoc._id,
        teacher: teacherUser._id,
        reference: 'DIVISION',
        classId: classDoc.id,
        divisionId: divDoc.id,
        isActive: true,
        createdBy: teacherUser.id,
        createdDate: now,
        deletedDate: null,
      },
    },
    { upsert: true }
  );
  const cwDoc = await db.collection('classworks').findOne({ orgId: orgDoc.id, id: cwId });

  await db.collection('classworkstudentlinks').updateOne(
    { orgId: orgDoc.id, classworkId: cwDoc.id, studentId: studentDoc.id },
    {
      $setOnInsert: {
        id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2',
        orgId: orgDoc.id,
        classworkId: cwDoc.id,
        classwork: cwDoc._id,
        subjectId: mathDoc.id,
        subject: mathDoc._id,
        studentId: studentDoc.id,
        student: studentDoc._id,
        classId: classDoc.id,
        divisionId: divDoc.id,
        isCompleted: true,
        addedBy: teacherUser._id,
        createdBy: teacherUser.id,
        createdDate: now,
        deletedDate: null,
      },
    },
    { upsert: true }
  );

  const todayStr = now.toISOString().slice(0, 10);
  await db.collection('attendances').updateOne(
    { orgId: orgDoc.id, divisionId: divDoc.id, dateVal: todayStr, deletedDate: null },
    {
      $setOnInsert: {
        id: 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1',
        orgId: orgDoc.id,
        classId: classDoc.id,
        divisionId: divDoc.id,
        dateVal: todayStr,
        item: [
          {
            id: crypto.randomUUID(),
            si: studentDoc.id,
            n: 'Aarav Demo',
            ip: true,
            il: false,
            r: '',
          },
        ],
        createdBy: teacherUser.id,
        createdDate: now,
        deletedDate: null,
      },
    },
    { upsert: true }
  );

  console.log('[seedDemoData] Demo seed verified for organization shortCode: "local"');
}

module.exports = { seedDemoData };
