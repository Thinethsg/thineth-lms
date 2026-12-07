import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding A.G. Thineth Thathsara Academy database...");

  const teacherPasswordHash = await bcrypt.hash("Teacher@2026", 10);
  const studentPasswordHash = await bcrypt.hash("Student@2026", 10);

  // 1. Teacher Admin
  const teacher = await prisma.user.upsert({
    where: { email: "teacher@thinethacademy.lk" },
    update: {},
    create: {
      role: "teacher",
      fullName: "A.G. Thineth Thathsara",
      email: "teacher@thinethacademy.lk",
      passwordHash: teacherPasswordHash,
      phone: "+94 77 123 4567",
      nicNumber: "199612345678",
      address: "Colombo 07, Sri Lanka",
      verificationStatus: "VERIFIED",
      otpVerified: true,
    },
  });

  // 2. Demo Student
  const demoStudent = await prisma.user.upsert({
    where: { email: "student@thinethacademy.lk" },
    update: {},
    create: {
      role: "student",
      studentId: "482910",
      fullName: "Kasun Perera",
      email: "student@thinethacademy.lk",
      passwordHash: studentPasswordHash,
      phone: "+94 71 987 6543",
      nicNumber: "200245678912",
      address: "No. 42, Temple Road, Kandy",
      verificationStatus: "VERIFIED",
      otpVerified: true,
    },
  });

  // 3. Courses
  const existingCourses = await prisma.course.findMany();
  let course1, course2, course3;

  if (existingCourses.length === 0) {
    course1 = await prisma.course.create({
      data: {
        title: "ICT & Software Engineering Mastery",
        subtitle: "Monthly Theory + Practical Lab",
        description:
          "Comprehensive monthly cohort covering algorithms, system design, and full-stack web architecture with live Zoom labs.",
        monthLabel: "December 2026",
        feeLkr: 3500,
      },
    });

    course2 = await prisma.course.create({
      data: {
        title: "UI/UX & Product Design Studio",
        subtitle: "Design Systems & Portfolio Cohort",
        description:
          "Hands-on design thinking, Figma workflows, and portfolio critique sessions led by A.G. Thineth Thathsara.",
        monthLabel: "December 2026",
        feeLkr: 4500,
      },
    });

    course3 = await prisma.course.create({
      data: {
        title: "Rapid Revision & Paper Class",
        subtitle: "Timed Past Papers & Marking Schemes",
        description:
          "Weekly timed structured & MCQ exams with individualized marking and printed tute packs delivered via SL Post.",
        monthLabel: "December 2026",
        feeLkr: 2500,
      },
    });
  } else {
    [course1, course2, course3] = existingCourses;
  }

  // 4. Enroll demo student in course1 & course3
  if (course1 && course3) {
    const validUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await prisma.enrollment.upsert({
      where: {
        userId_courseId: { userId: demoStudent.id, courseId: course1.id },
      },
      update: {},
      create: {
        userId: demoStudent.id,
        courseId: course1.id,
        status: "ACTIVE",
        validUntil,
      },
    });
    await prisma.enrollment.upsert({
      where: {
        userId_courseId: { userId: demoStudent.id, courseId: course3.id },
      },
      update: {},
      create: {
        userId: demoStudent.id,
        courseId: course3.id,
        status: "ACTIVE",
        validUntil,
      },
    });
  }

  // 5. Live Classes
  const existingLive = await prisma.liveClass.count();
  if (existingLive === 0 && course1 && course3) {
    const pastClass = await prisma.liveClass.create({
      data: {
        courseId: course1.id,
        title: "Week 1: Database Normalization & ER Modeling",
        topic: "1NF, 2NF, 3NF and Practical SQL Schema Design",
        scheduledAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        durationMinutes: 90,
        zoomUrl: "https://zoom.us/j/99011223344",
        meetingId: "990 1122 3344",
        passcode: "THINETH26",
      },
    });

    await prisma.attendance.create({
      data: {
        userId: demoStudent.id,
        liveClassId: pastClass.id,
      },
    });

    await prisma.liveClass.create({
      data: {
        courseId: course1.id,
        title: "Week 2: REST APIs, Auth & Role-Based Security",
        topic: "JWT, Middleware, and Secure Architecture Patterns",
        scheduledAt: new Date(Date.now() + 4 * 60 * 60 * 1000),
        durationMinutes: 120,
        zoomUrl: "https://zoom.us/j/99055667788",
        meetingId: "990 5566 7788",
        passcode: "THINETH26",
      },
    });

    await prisma.liveClass.create({
      data: {
        courseId: course3.id,
        title: "Paper 04 Live Discussion & Marking Clinic",
        topic: "Common pitfalls & time-management strategies",
        scheduledAt: new Date(Date.now() + 28 * 60 * 60 * 1000),
        durationMinutes: 90,
        zoomUrl: "https://zoom.us/j/99088990011",
        meetingId: "990 8899 0011",
        passcode: "PAPER04",
      },
    });
  }

  // 6. Recorded Lessons
  const existingRecordings = await prisma.recordedLesson.count();
  if (existingRecordings === 0 && course1 && course2 && course3) {
    await prisma.recordedLesson.createMany({
      data: [
        {
          courseId: course1.id,
          category: "Theory",
          title: "Lesson 01: Relational Algebra & SQL Foundations",
          description: "Complete walkthrough of relational models with worked examples.",
          videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
          notesUrl: "/sample-notes.txt",
          duration: "58 mins",
        },
        {
          courseId: course1.id,
          category: "Practical Lab",
          title: "Lesson 02: Building Type-Safe APIs with Next.js",
          description: "End-to-end API route validation and Prisma queries.",
          videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
          notesUrl: "/sample-notes.txt",
          duration: "72 mins",
        },
        {
          courseId: course3.id,
          category: "Paper Class",
          title: "Model Paper 03: Structured Essay Breakdown",
          description: "Line-by-line marking scheme review for full marks.",
          videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
          notesUrl: "/sample-notes.txt",
          duration: "65 mins",
        },
        {
          courseId: course2.id,
          category: "Design Workshop",
          title: "Design Systems & Token Architecture in Figma",
          description: "How to structure scalable typography, spacing, and color tokens.",
          videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
          notesUrl: "/sample-notes.txt",
          duration: "50 mins",
        },
      ],
    });
  }

  // 7. Exams & Graded Report
  const existingExams = await prisma.exam.count();
  if (existingExams === 0 && course1 && course3) {
    const pastExam = await prisma.exam.create({
      data: {
        courseId: course3.id,
        title: "Monthly Evaluation Exam — November 2026",
        description: "Covers Data Structures, Logic Gates, and SQL Queries.",
        startsAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        endsAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000),
        durationMinutes: 60,
        totalMarks: 100,
        allowDocumentUpload: true,
        questionsJson: JSON.stringify([]),
      },
    });

    await prisma.examSubmission.create({
      data: {
        examId: pastExam.id,
        userId: demoStudent.id,
        score: 88,
        rank: 3,
        grade: "A+",
        remarks: "Excellent structured answers! Focus slightly more on query optimization.",
        status: "GRADED",
      },
    });

    await prisma.exam.create({
      data: {
        courseId: course1.id,
        title: "December Timed Assessment — Paper 01",
        description:
          "Answer the online MCQs and upload your handwritten structured answers (PDF/Image) before the timer expires.",
        startsAt: new Date(Date.now() - 60 * 60 * 1000),
        endsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        durationMinutes: 45,
        totalMarks: 100,
        allowDocumentUpload: true,
        questionsJson: JSON.stringify([
          {
            id: "q1",
            question: "Which normal form eliminates transitive dependencies?",
            options: ["1NF", "2NF", "3NF", "UNF"],
            correctIndex: 2,
          },
          {
            id: "q2",
            question: "Which HTTP status code indicates an authenticated user lacks permission?",
            options: ["401 Unauthorized", "403 Forbidden", "404 Not Found", "422 Unprocessable"],
            correctIndex: 1,
          },
          {
            id: "q3",
            question: "In Next.js App Router, which file protects routes before rendering?",
            options: ["middleware.ts", "layout.tsx", "route.ts", "globals.css"],
            correctIndex: 0,
          },
        ]),
      },
    });
  }

  // 8. Courier & SL Post Delivery
  const existingDeliveries = await prisma.delivery.count();
  if (existingDeliveries === 0) {
    await prisma.delivery.create({
      data: {
        userId: demoStudent.id,
        itemTitle: "December Study Pack, Tutes & Printed Model Papers",
        carrier: "SL_POST",
        trackingNumber: "SLSP-88492014LK",
        trackingUrl: "https://www.slpost.gov.lk/",
        status: "IN_TRANSIT",
        notes: "Dispatched from Colombo Central Mail Exchange to Kandy.",
      },
    });
  }

  // 9. About Page Content
  await prisma.siteContent.upsert({
    where: { key: "about_page" },
    update: {},
    create: {
      key: "about_page",
      title: "A.G. Thineth Thathsara Academy",
      subtitle: "Empowering Sri Lankan Students with Industry-Grade Technology & Design Education",
      body: `Welcome to the official Learning Management System and Academy Platform of A.G. Thineth Thathsara.\n\nOur academy combines structured academic mastery with real-world software engineering and product design principles. Every student receives personalized mentorship, live interactive Zoom sessions, categorized HD lesson recordings, timed evaluations, and printed study packs delivered island-wide via SL Post and leading local couriers.\n\nWhether you are preparing for national examinations or building a career in technology and design, our structured monthly cohorts are designed to help you excel.`,
      highlights: JSON.stringify([
        "Unique 6-Digit Student ID & Verified Enrollment",
        "Island-Wide Study Pack Delivery via SL Post & Local Couriers",
        "Live Zoom Classes with Automated Attendance & HD Recordings",
        "24/7 AI Tutor & Individualized Exam Feedback",
      ]),
    },
  });

  // 10. FAQs
  const existingFaqs = await prisma.faqItem.count();
  if (existingFaqs === 0) {
    await prisma.faqItem.createMany({
      data: [
        {
          category: "Registration & Login",
          question: "How do I receive my 6-digit Student ID?",
          answer:
            "Once you complete registration with your clear photo and NIC images, your unique 6-digit Student ID is generated automatically and sent to your registered email address.",
          sortOrder: 1,
        },
        {
          category: "Payments & Bank Slips",
          question: "How long does bank slip verification take?",
          answer:
            "Bank slips from any Sri Lankan bank (BOC, People's Bank, Commercial, HNB, Sampath, etc.) are verified by the Teacher Admin within 2–12 hours, unlocking your class access automatically.",
          sortOrder: 2,
        },
        {
          category: "Study Pack Delivery",
          question: "How can I track my printed tutes and study packs?",
          answer:
            "Open the Courier & SL Post Tracking portal in your dashboard to view your tracking number, carrier (SL Post Speed Post, Prompt Xpress, Domex, etc.), and live delivery stage.",
          sortOrder: 3,
        },
      ],
    });
  }

  // 11. Private Topmate Note (Teacher Only)
  const existingTopmate = await prisma.topmateNote.count();
  if (existingTopmate === 0) {
    await prisma.topmateNote.create({
      data: {
        sessionName: "Breaking into Design — 30-min Video Session",
        menteeName: "External Mentee (Topmate)",
        scheduledAt: "Friday, 8:00 PM IST",
        notes: "Portfolio review and career transition roadmap.",
        status: "UPCOMING",
      },
    });
  }

  console.log("Seed completed successfully.", {
    teacherEmail: teacher.email,
    demoStudentId: demoStudent.studentId,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
