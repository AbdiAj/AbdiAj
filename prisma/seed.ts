import { PrismaClient, type Prisma } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { categories, instructors, students } from './seed-data';
import { courses } from './seed-courses';

const prisma = new PrismaClient();

const DEMO_PASSWORD = 'Baro@2025';
/** Optional CDN base for lesson videos, e.g. https://cdn.example.com/lessons */
const VIDEO_BASE = process.env.SEED_VIDEO_BASE_URL?.replace(/\/$/, '') ?? '';

function slugifyLesson(title: string, index: number): string {
  const base = title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 60);
  return `${index + 1}-${base || 'lesson'}`;
}

function daysAgo(days: number): Date {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

async function main() {
  console.log('Clearing existing data…');
  await prisma.$transaction([
    prisma.quizAttempt.deleteMany(),
    prisma.answer.deleteMany(),
    prisma.question.deleteMany(),
    prisma.quiz.deleteMany(),
    prisma.note.deleteMany(),
    prisma.lessonProgress.deleteMany(),
    prisma.certificate.deleteMany(),
    prisma.review.deleteMany(),
    prisma.payment.deleteMany(),
    prisma.savedCourse.deleteMany(),
    prisma.enrollment.deleteMany(),
    prisma.lesson.deleteMany(),
    prisma.course.deleteMany(),
    prisma.instructor.deleteMany(),
    prisma.category.deleteMany(),
    prisma.contactMessage.deleteMany(),
    prisma.passwordResetToken.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  console.log('Creating administrator…');
  await prisma.user.create({
    data: {
      name: 'Baro Academy Admin',
      email: 'admin@baroacademy.so',
      passwordHash,
      role: 'ADMIN',
      country: 'Somalia',
      phone: '+252 61 234 5678',
      bio: 'Platform administrator for Baro Academy.',
      locale: 'so',
    },
  });

  console.log('Creating categories…');
  const categoryMap = new Map<string, string>();
  for (const category of categories) {
    const created = await prisma.category.create({ data: category });
    categoryMap.set(created.slug, created.id);
  }

  console.log('Creating instructors…');
  const instructorMap = new Map<string, string>();
  for (const instructor of instructors) {
    const user = await prisma.user.create({
      data: {
        name: instructor.name,
        email: instructor.email,
        passwordHash,
        role: 'INSTRUCTOR',
        bio: instructor.bio,
        country: instructor.country,
        locale: 'so',
      },
    });
    const created = await prisma.instructor.create({
      data: {
        userId: user.id,
        slug: instructor.slug,
        headline: instructor.headline,
        bio: instructor.bio,
        skills: instructor.skills,
        featured: instructor.featured ?? false,
      },
    });
    instructorMap.set(instructor.slug, created.id);
  }

  console.log('Creating students…');
  const studentIds: string[] = [];
  for (const [index, student] of students.entries()) {
    const user = await prisma.user.create({
      data: {
        name: student.name,
        email: student.email,
        passwordHash,
        role: 'STUDENT',
        country: student.country,
        locale: index % 3 === 0 ? 'en' : 'so',
        createdAt: daysAgo(120 - index * 7),
      },
    });
    studentIds.push(user.id);
  }

  console.log('Creating courses, lessons and quizzes…');
  const courseIds: { id: string; slug: string; price: number; lessonIds: string[]; quizIds: string[] }[] = [];

  for (const [courseIndex, course] of courses.entries()) {
    const categoryId = categoryMap.get(course.category);
    const instructorId = instructorMap.get(course.instructor);
    if (!categoryId || !instructorId) throw new Error(`Missing relation for course ${course.slug}`);

    const durationMin = course.lessons.reduce((sum, lesson) => sum + lesson.durationMin, 0);

    const created = await prisma.course.create({
      data: {
        slug: course.slug,
        title: course.title,
        subtitle: course.subtitle,
        description: course.description,
        language: course.language,
        level: course.level,
        price: course.price,
        compareAtPrice: course.compareAtPrice ?? null,
        durationMin,
        thumbnail: `/courses/${course.slug}.svg`,
        requirements: course.requirements,
        outcomes: course.outcomes,
        tags: course.tags,
        featured: course.featured ?? false,
        published: true,
        categoryId,
        instructorId,
        createdAt: daysAgo(200 - courseIndex * 14),
      },
    });

    const lessonIds: string[] = [];
    for (const [lessonIndex, lesson] of course.lessons.entries()) {
      const createdLesson = await prisma.lesson.create({
        data: {
          courseId: created.id,
          title: lesson.title,
          slug: slugifyLesson(lesson.title, lessonIndex),
          description: lesson.content.split('\n')[0].slice(0, 180),
          type: VIDEO_BASE ? 'VIDEO' : 'ARTICLE',
          videoUrl: VIDEO_BASE ? `${VIDEO_BASE}/${course.slug}/${lessonIndex + 1}.mp4` : null,
          content: lesson.content,
          durationMin: lesson.durationMin,
          position: lessonIndex + 1,
          section: lesson.section,
          isPreview: lesson.isPreview ?? false,
          resources: (lesson.resources ?? []) as unknown as Prisma.InputJsonValue,
        },
      });
      lessonIds.push(createdLesson.id);
    }

    const quizIds: string[] = [];
    for (const quiz of course.quizzes) {
      const lessonId = lessonIds[quiz.afterLesson] ?? null;
      const createdQuiz = await prisma.quiz.create({
        data: {
          courseId: created.id,
          lessonId,
          title: quiz.title,
          description: quiz.description,
          passingScore: quiz.passingScore,
          questions: {
            create: quiz.questions.map((question, questionIndex) => ({
              prompt: question.prompt,
              explanation: question.explanation,
              position: questionIndex + 1,
              points: 1,
              answers: {
                create: question.answers.map((answer, answerIndex) => ({
                  text: answer.text,
                  isCorrect: answer.correct ?? false,
                  position: answerIndex + 1,
                })),
              },
            })),
          },
        },
      });
      quizIds.push(createdQuiz.id);
    }

    courseIds.push({ id: created.id, slug: created.slug, price: created.price, lessonIds, quizIds });
  }

  console.log('Creating enrollments, progress, payments, reviews and certificates…');

  const reviewTexts = [
    {
      rating: 5,
      title: 'Aad iyo aad ayaan uga faa’iiday',
      body: 'Macallinku si fudud ayuu wax u sharxaa. Waxaan bilaabay anigoon waxba aqoon, hadda waxaan dhisay mashruuc aan xitaa shaqo ku codsaday. Casharrada gaagaaban ayaa iiga fiicnaa sababtoo ah waxaan wax bartaa habeenkii shaqada ka dib.',
    },
    {
      rating: 5,
      title: 'Practical and honest teaching',
      body: 'No filler, no long theory. Every lesson gave me something I could use the same week at work. The quizzes were genuinely useful for checking I had understood before moving on.',
    },
    {
      rating: 4,
      title: 'Wanaagsan, laakiin waxaan rabay tusaalayaal dheeraad ah',
      body: 'Nuxurku waa fiican yahay oo si habaysan ayuu u socdaa. Waxaan jeclaan lahaa in lagu daro tusaalayaal badan oo mashruuc ah, laakiin guud ahaan waan ku qanacsanahay oo waan ku talin lahaa.',
    },
    {
      rating: 5,
      title: 'Best money I spent this year',
      body: 'I compared several online courses before choosing this one. Being able to learn in Somali made a real difference — I finally understood concepts I had struggled with in English-only courses.',
    },
    {
      rating: 4,
      title: 'Habka waxbarashadu waa mid casri ah',
      body: 'Shahaadada ayaa i caawisay markii aan shaqo codsanayay. Imtixaannada dhammaadka qaybta ayaa i xaqiijiyay inaan fahmay. Waxaan ku talinayaa qof kasta oo doonaya inuu xirfad cusub barto.',
    },
    {
      rating: 5,
      title: 'Clear, structured and worth the time',
      body: 'The instructor clearly teaches this for a living. Explanations are short, the examples are local and realistic, and the downloadable resources saved me hours.',
    },
  ];

  let reviewIndex = 0;
  let paymentCounter = 1000;

  for (const [courseIndex, course] of courseIds.entries()) {
    // A varying slice of students enrolls in each course.
    const enrolledStudents = studentIds.filter(
      (_, studentIndex) => (studentIndex + courseIndex) % 10 < 6 - (courseIndex % 3),
    );

    for (const [position, userId] of enrolledStudents.entries()) {
      // Rotate completion levels so the platform shows realistic progress.
      const pattern = (position + courseIndex) % 4;
      const completedCount =
        pattern === 0
          ? course.lessonIds.length
          : pattern === 1
            ? Math.ceil(course.lessonIds.length * 0.6)
            : pattern === 2
              ? Math.ceil(course.lessonIds.length * 0.25)
              : 0;

      const progressPct =
        course.lessonIds.length === 0
          ? 0
          : Math.round((completedCount / course.lessonIds.length) * 100);
      const isComplete = progressPct >= 100;

      const enrollment = await prisma.enrollment.create({
        data: {
          userId,
          courseId: course.id,
          progressPct,
          status: isComplete ? 'COMPLETED' : 'ACTIVE',
          completedAt: isComplete ? daysAgo(5 + position) : null,
          createdAt: daysAgo(60 - position * 3),
          lastViewedLessonId:
            completedCount > 0
              ? (course.lessonIds[Math.min(completedCount, course.lessonIds.length - 1)] ?? null)
              : (course.lessonIds[0] ?? null),
        },
      });

      for (let lessonIndex = 0; lessonIndex < completedCount; lessonIndex += 1) {
        await prisma.lessonProgress.create({
          data: {
            userId,
            lessonId: course.lessonIds[lessonIndex],
            completed: true,
            secondsSpent: 300 + lessonIndex * 45,
            completedAt: daysAgo(50 - lessonIndex),
          },
        });
      }

      // Payment record for paid courses.
      if (course.price > 0) {
        paymentCounter += 1;
        await prisma.payment.create({
          data: {
            reference: `BARO-${paymentCounter}`,
            userId,
            courseId: course.id,
            amount: course.price,
            currency: 'USD',
            status: 'PAID',
            provider: position % 2 === 0 ? 'EVC_PLUS' : 'STRIPE',
            providerRef: `seed_${paymentCounter}`,
            createdAt: enrollment.createdAt,
          },
        });
      }

      // Certificate for finished courses.
      if (isComplete) {
        const courseRecord = await prisma.course.findUnique({
          where: { id: course.id },
          include: { instructor: { include: { user: { select: { name: true } } } } },
        });
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (courseRecord && user) {
          await prisma.certificate.create({
            data: {
              certificateId: `BARO-${new Date().getFullYear()}-${course.slug
                .slice(0, 3)
                .toUpperCase()}-${(paymentCounter + position).toString().padStart(5, '0')}`,
              userId,
              courseId: course.id,
              studentName: user.name,
              courseTitle: courseRecord.title,
              instructorName: courseRecord.instructor.user.name,
              issuedAt: enrollment.completedAt ?? new Date(),
            },
          });
        }
      }

      // Reviews from students who made real progress.
      if (progressPct >= 60 && position < 3) {
        const review = reviewTexts[reviewIndex % reviewTexts.length];
        reviewIndex += 1;
        await prisma.review.create({
          data: {
            userId,
            courseId: course.id,
            rating: review.rating,
            title: review.title,
            body: review.body,
            approved: true,
            createdAt: daysAgo(20 - position * 2),
          },
        });
      }

      // Quiz attempts for students who reached the quiz.
      if (course.quizIds.length > 0 && progressPct >= 25) {
        const quiz = await prisma.quiz.findUnique({
          where: { id: course.quizIds[0] },
          include: { questions: { include: { answers: true } } },
        });
        if (quiz) {
          const answers: Record<string, string> = {};
          let correct = 0;
          quiz.questions.forEach((question, questionIndex) => {
            const correctAnswer = question.answers.find((answer) => answer.isCorrect);
            const wrongAnswer = question.answers.find((answer) => !answer.isCorrect);
            // Most students get most answers right; one pattern misses one question.
            const pickCorrect = !(pattern === 2 && questionIndex === 0);
            const chosen = pickCorrect ? correctAnswer : wrongAnswer;
            if (chosen) {
              answers[question.id] = chosen.id;
              if (chosen.isCorrect) correct += 1;
            }
          });
          const score = Math.round((correct / Math.max(1, quiz.questions.length)) * 100);
          await prisma.quizAttempt.create({
            data: {
              quizId: quiz.id,
              userId,
              score,
              passed: score >= quiz.passingScore,
              answers,
              createdAt: daysAgo(15 - position),
            },
          });
        }
      }
    }
  }

  console.log('Saving a few bookmarks and one contact message…');
  await prisma.savedCourse.createMany({
    data: [
      { userId: studentIds[0], courseId: courseIds[1].id },
      { userId: studentIds[0], courseId: courseIds[4].id },
      { userId: studentIds[1], courseId: courseIds[2].id },
      { userId: studentIds[2], courseId: courseIds[0].id },
    ],
    skipDuplicates: true,
  });

  await prisma.contactMessage.create({
    data: {
      name: 'Cabdifataax Warsame',
      email: 'cabdifataax@example.com',
      subject: 'Koorso ganacsi oo kooxeed',
      message:
        'Salaan. Waxaan haystaa 12 shaqaale oo aan rabo inay qaataan koorsada suuq-geynta dijitaalka. Ma jiraa qiimo koox ah? Mahadsanid.',
    },
  });

  const counts = {
    users: await prisma.user.count(),
    courses: await prisma.course.count(),
    lessons: await prisma.lesson.count(),
    quizzes: await prisma.quiz.count(),
    questions: await prisma.question.count(),
    enrollments: await prisma.enrollment.count(),
    certificates: await prisma.certificate.count(),
    reviews: await prisma.review.count(),
    payments: await prisma.payment.count(),
  };

  console.log('\nSeed complete:', counts);
  console.log(`\nDemo accounts (password: ${DEMO_PASSWORD})`);
  console.log('  admin@baroacademy.so       — administrator');
  console.log('  cabdiraxman@baroacademy.so — instructor');
  console.log('  amina@example.com          — student');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
