import { Injectable, NotFoundException, ForbiddenException } from "@nestjs/common";
import { prisma, Prisma } from "@openora/database";
import type { JwtUser } from "@openora/common";

@Injectable()
export class ProfessionalService {
  async ensure(user: JwtUser) {
    return prisma.professionalProfile.upsert({
      where: { userId: user.sub },
      create: { userId: user.sub },
      update: {},
      include: this.fullInclude(),
    });
  }

  private fullInclude() {
    return {
      experiences: { orderBy: { startDate: Prisma.SortOrder.desc } },
      educations: { orderBy: { startDate: Prisma.SortOrder.desc } },
      skills: true,
      certifications: true,
      languages: true,
      portfolios: { include: { productRef: true } },
      resumes: true,
    };
  }

  async getByUsername(username: string) {
    const profile = await prisma.profile.findUnique({ where: { username } });
    if (!profile) throw new NotFoundException("User not found");
    return prisma.professionalProfile.findUnique({
      where: { userId: profile.userId },
      include: this.fullInclude(),
    });
  }

  async update(
    user: JwtUser,
    data: {
      headline?: string;
      about?: string;
      location?: string;
      openToWork?: boolean;
      resumePrivacy?: string;
    },
  ) {
    await this.ensure(user);
    return prisma.professionalProfile.update({
      where: { userId: user.sub },
      data,
      include: this.fullInclude(),
    });
  }

  // Experiences
  async addExperience(user: JwtUser, data: any) {
    const p = await this.ensure(user);
    return prisma.experience.create({ data: { profileId: p.id, ...data } });
  }

  async updateExperience(user: JwtUser, id: string, data: any) {
    await this.ownExperience(user, id);
    return prisma.experience.update({ where: { id }, data });
  }

  async removeExperience(user: JwtUser, id: string) {
    await this.ownExperience(user, id);
    return prisma.experience.delete({ where: { id } });
  }

  private async ownExperience(user: JwtUser, id: string) {
    const exp = await prisma.experience.findUnique({ where: { id } });
    if (!exp) throw new NotFoundException("Experience not found");
    const p = await prisma.professionalProfile.findUnique({ where: { userId: user.sub } });
    if (!p || exp.profileId !== p.id) throw new ForbiddenException();
  }

  // Educations
  async addEducation(user: JwtUser, data: any) {
    const p = await this.ensure(user);
    return prisma.education.create({ data: { profileId: p.id, ...data } });
  }

  async removeEducation(user: JwtUser, id: string) {
    const edu = await prisma.education.findUnique({ where: { id } });
    if (!edu) throw new NotFoundException("Education not found");
    const p = await prisma.professionalProfile.findUnique({ where: { userId: user.sub } });
    if (!p || edu.profileId !== p.id) throw new ForbiddenException();
    return prisma.education.delete({ where: { id } });
  }

  // Skills
  async addSkill(user: JwtUser, name: string) {
    const p = await this.ensure(user);
    return prisma.skill.create({ data: { profileId: p.id, name } });
  }

  async removeSkill(user: JwtUser, id: string) {
    const s = await prisma.skill.findUnique({ where: { id } });
    if (!s) throw new NotFoundException("Skill not found");
    const p = await prisma.professionalProfile.findUnique({ where: { userId: user.sub } });
    if (!p || s.profileId !== p.id) throw new ForbiddenException();
    return prisma.skill.delete({ where: { id } });
  }

  async endorseSkill(id: string) {
    return prisma.skill.update({ where: { id }, data: { endorsements: { increment: 1 } } });
  }

  // Certifications
  async addCertification(user: JwtUser, data: any) {
    const p = await this.ensure(user);
    return prisma.certification.create({ data: { profileId: p.id, ...data } });
  }

  async removeCertification(user: JwtUser, id: string) {
    const c = await prisma.certification.findUnique({ where: { id } });
    if (!c) throw new NotFoundException("Certification not found");
    const p = await prisma.professionalProfile.findUnique({ where: { userId: user.sub } });
    if (!p || c.profileId !== p.id) throw new ForbiddenException();
    return prisma.certification.delete({ where: { id } });
  }

  // Languages
  async addLanguage(user: JwtUser, data: { name: string; proficiency?: string }) {
    const p = await this.ensure(user);
    return prisma.language.create({ data: { profileId: p.id, ...data } });
  }

  async removeLanguage(user: JwtUser, id: string) {
    const l = await prisma.language.findUnique({ where: { id } });
    if (!l) throw new NotFoundException("Language not found");
    const p = await prisma.professionalProfile.findUnique({ where: { userId: user.sub } });
    if (!p || l.profileId !== p.id) throw new ForbiddenException();
    return prisma.language.delete({ where: { id } });
  }

  // Portfolios
  async addPortfolio(user: JwtUser, data: any) {
    const p = await this.ensure(user);
    return prisma.portfolio.create({ data: { profileId: p.id, ...data } });
  }

  async removePortfolio(user: JwtUser, id: string) {
    const pf = await prisma.portfolio.findUnique({ where: { id } });
    if (!pf) throw new NotFoundException("Portfolio item not found");
    const p = await prisma.professionalProfile.findUnique({ where: { userId: user.sub } });
    if (!p || pf.profileId !== p.id) throw new ForbiddenException();
    return prisma.portfolio.delete({ where: { id } });
  }

  // Resumes
  async createResume(user: JwtUser, data: { title: string; data: any }) {
    const p = await this.ensure(user);
    const shareToken = `${p.id}-${Date.now().toString(36)}`;
    return prisma.resume.create({
      data: { profileId: p.id, title: data.title, data: data.data, shareToken },
    });
  }

  async getResumeByToken(token: string) {
    return prisma.resume.findUnique({
      where: { shareToken: token },
      include: { profile: { include: this.fullInclude() } },
    });
  }

  async removeResume(user: JwtUser, id: string) {
    const r = await prisma.resume.findUnique({ where: { id } });
    if (!r) throw new NotFoundException("Resume not found");
    const p = await prisma.professionalProfile.findUnique({ where: { userId: user.sub } });
    if (!p || r.profileId !== p.id) throw new ForbiddenException();
    return prisma.resume.delete({ where: { id } });
  }
}
