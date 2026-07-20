import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from "@nestjs/common";
import { prisma } from "@openora/database";
import type { JwtUser } from "@openora/common";

@Injectable()
export class JobsService {
  async list(query: {
    category?: string;
    remote?: boolean;
    q?: string;
    companyId?: string;
    cursor?: string;
    limit?: number;
  }) {
    const where: any = { status: "OPEN" };
    if (query.category) where.category = query.category;
    if (query.remote) where.remote = true;
    if (query.companyId) where.companyId = query.companyId;
    if (query.q) {
      where.OR = [
        { title: { contains: query.q, mode: "insensitive" } },
        { description: { contains: query.q, mode: "insensitive" } },
      ];
    }
    const take = Math.min(query.limit ?? 20, 50);
    const jobs = await prisma.job.findMany({
      where,
      include: { company: true, poster: { include: { profile: true } } },
      orderBy: { createdAt: "desc" },
      take: take + 1,
      ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
    });
    const hasMore = jobs.length > take;
    return { items: jobs.slice(0, take), nextCursor: hasMore ? jobs[take - 1].id : null };
  }

  async get(id: string) {
    const job = await prisma.job.findUnique({
      where: { id },
      include: { company: true, poster: { include: { profile: true } }, applications: true },
    });
    if (!job) throw new NotFoundException("Job not found");
    return job;
  }

  async create(user: JwtUser, data: any) {
    return prisma.job.create({
      data: {
        posterId: user.sub,
        title: data.title,
        description: data.description,
        category: data.category,
        companyId: data.companyId,
        location: data.location,
        remote: !!data.remote,
        employmentType: data.employmentType,
        salaryMin: data.salaryMin,
        salaryMax: data.salaryMax,
        currency: data.currency ?? "USD",
        status: data.status ?? "OPEN",
      },
      include: { company: true },
    });
  }

  async update(user: JwtUser, id: string, data: any) {
    const job = await this.ownJob(user, id);
    return prisma.job.update({ where: { id: job.id }, data });
  }

  async close(user: JwtUser, id: string) {
    await this.ownJob(user, id);
    return prisma.job.update({ where: { id }, data: { status: "CLOSED" } });
  }

  async remove(user: JwtUser, id: string) {
    await this.ownJob(user, id);
    return prisma.job.delete({ where: { id } });
  }

  private async ownJob(user: JwtUser, id: string) {
    const job = await prisma.job.findUnique({ where: { id } });
    if (!job) throw new NotFoundException("Job not found");
    if (job.posterId !== user.sub) throw new ForbiddenException();
    return job;
  }

  // Applications
  async apply(user: JwtUser, jobId: string, data: { resumeId?: string; coverLetter?: string }) {
    const job = await prisma.job.findUnique({ where: { id: jobId } });
    if (!job) throw new NotFoundException("Job not found");
    if (job.status !== "OPEN") throw new BadRequestException("Job is not open");
    return prisma.application.upsert({
      where: { jobId_applicantId: { jobId, applicantId: user.sub } },
      create: {
        jobId,
        applicantId: user.sub,
        resumeId: data.resumeId,
        coverLetter: data.coverLetter,
        status: "SUBMITTED",
      },
      update: { resumeId: data.resumeId, coverLetter: data.coverLetter, status: "SUBMITTED" },
      include: { job: true, applicant: { include: { profile: true } } },
    });
  }

  async listApplicationsForJob(user: JwtUser, jobId: string) {
    await this.ownJob(user, jobId);
    return prisma.application.findMany({
      where: { jobId },
      include: { applicant: { include: { profile: true } } },
      orderBy: { createdAt: "desc" },
    });
  }

  async myApplications(user: JwtUser) {
    return prisma.application.findMany({
      where: { applicantId: user.sub },
      include: { job: { include: { company: true } } },
      orderBy: { createdAt: "desc" },
    });
  }

  async setApplicationStatus(user: JwtUser, applicationId: string, status: string) {
    const app = await prisma.application.findUnique({ where: { id: applicationId }, include: { job: true } });
    if (!app) throw new NotFoundException("Application not found");
    if (app.job.posterId !== user.sub) throw new ForbiddenException();
    return prisma.application.update({ where: { id: applicationId }, data: { status } });
  }
}

@Injectable()
export class CompaniesService {
  async list(query: { industry?: string; q?: string }) {
    const where: any = {};
    if (query.industry) where.industry = query.industry;
    if (query.q) where.name = { contains: query.q, mode: "insensitive" };
    return prisma.companyPage.findMany({
      where,
      include: { jobs: { where: { status: "OPEN" }, take: 5 }, _count: { select: { jobs: true, events: true } } },
      orderBy: { createdAt: "desc" },
    });
  }

  async get(id: string) {
    const company = await prisma.companyPage.findUnique({
      where: { id },
      include: {
        jobs: { where: { status: "OPEN" }, orderBy: { createdAt: "desc" } },
        events: { orderBy: { startsAt: "asc" } },
        businessProfile: { include: { pages: true } },
      },
    });
    if (!company) throw new NotFoundException("Company not found");
    return company;
  }
}
