const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const LOCAL_URI = process.env.LOCAL_MONGO_URI || 'mongodb://127.0.0.1:27017/f12_sm_local';

function assertLocalUri(uri) {
  let parsed;
  try {
    parsed = new URL(uri);
  } catch {
    throw new Error(`Invalid MongoDB URI: ${uri}`);
  }
  const allowCloudDemo =
    process.env.ALLOW_DEMO_CLOUD_SEED === 'true' &&
    process.env.SEED_DB_NAME === 'f12_sm_demo';
  if (!allowCloudDemo && !['127.0.0.1', 'localhost'].includes(parsed.hostname)) {
    throw new Error(`SAFETY ABORT: Refusing to seed non-local MongoDB host "${parsed.hostname}"`);
  }
}

async function seed() {
  assertLocalUri(LOCAL_URI);
  const client = new MongoClient(LOCAL_URI);
  await client.connect();
  const dbName = process.env.SEED_DB_NAME || 'f12_sm_local';
  const db = client.db(dbName);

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

  // 2. Seed local test users (clearly identifiable non-production test data)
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
  const teacherUser = await db.collection('users').findOne({ phoneNumber: '+917777777777' });
  const guardianUser = await db.collection('users').findOne({ phoneNumber: '+916666666666' });

  // 3. OrganizationMemberLinks
  const links = [
    { user: adminUser, role: ['ADMIN'], uId: 'LOC001' },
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

  console.log('Local seed completed for database: f12_sm_local');
  console.log('Seeded organization shortCode: "local"');
  await client.close();
}

seed().catch((err) => {
  console.error('Local seed failed:', err);
  process.exit(1);
});
