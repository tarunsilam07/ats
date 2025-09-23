// Note: This interface is now synchronized with the one in ResumeAnalysis.tsx
export interface AnalysisResult {
  overallScore: number;
  atsScore: number;
  recommendedRoles: string[];
  strengths: string[];
  improvements: string[];
  keywordMatches: number;
  sections: {
    personalDetails: number;
    experience: number;
    education: number;
    skills: number;
    languages: number;
    certificates: number;
    formatting: number;
  };
  metrics: {
    wordCount: number;
    quantifiableResults: number;
    actionVerbs: number;
    keywordDensity: number;
  };
  candidateName?: string;
}

export interface ParsedResume {
  text: string;
  name?: string;
  email?: string;
  phone?: string;
  experience?: any[];
  education?: any[];
  skills?: string[];
  sections?: Record<string, any>;
}

export class ResumeAnalyzer {
  // --- CONSTANTS FOR ANALYSIS ---
  private static readonly TECH_KEYWORDS = [
      'javascript', 'typescript', 'python', 'java', 'go', 'c#', 'react', 'angular', 'vue',
      'node.js', 'sql', 'nosql', 'mongodb', 'postgresql', 'aws', 'azure', 'gcp', 'docker',
      'kubernetes', 'git', 'agile', 'scrum', 'ci/cd', 'api', 'restful', 'graphql',
      'machine learning', 'data analysis', 'tensorflow', 'pytorch', 'project management',
      'product management', 'leadership', 'teamwork', 'communication', 'problem-solving'
  ];

  private static readonly ROLE_MAPPINGS = {
    'Software Engineer': ['javascript', 'python', 'java', 'react', 'node.js', 'api', 'git'],
    'Data Scientist': ['python', 'machine learning', 'sql', 'data analysis', 'tensorflow'],
    'Product Manager': ['product management', 'agile', 'scrum', 'leadership', 'communication'],
    'Frontend Developer': ['javascript', 'typescript', 'react', 'angular', 'vue', 'css', 'html'],
    'Backend Developer': ['python', 'java', 'go', 'node.js', 'sql', 'api', 'nosql', 'restful'],
    'DevOps Engineer': ['aws', 'azure', 'gcp', 'docker', 'kubernetes', 'ci/cd', 'terraform'],
    'Full Stack Developer': ['javascript', 'typescript', 'react', 'node.js', 'sql', 'api', 'git'],
    'Machine Learning Engineer': ['python', 'machine learning', 'tensorflow', 'pytorch', 'aws']
  };

  private static readonly ACTION_VERBS = [
      'accelerated', 'achieved', 'administered', 'advised', 'advocated', 'analyzed', 'authored',
      'built', 'calculated', 'collaborated', 'conceived', 'coordinated', 'created', 'debugged',
      'decreased', 'delivered', 'designed', 'developed', 'directed', 'documented', 'drove',
      'engineered', 'enhanced', 'established', 'executed', 'facilitated', 'generated', 'guided',
      'identified', 'implemented', 'improved', 'increased', 'initiated', 'innovated', 'inspired',
      'integrated', 'interviewed', 'launched', 'led', 'managed', 'mentored', 'negotiated',
      'operated', 'optimized', 'orchestrated', 'overhauled', 'pioneered', 'planned', 'produced',
      'proposed', 'quantified', 'reduced', 'refactored', 'redesigned', 'resolved', 'restructured',
      'revamped', 'scaled', 'shipped', 'simplified', 'spearheaded', 'streamlined', 'trained'
  ];

  // --- HELPER METHODS FOR METRICS ---

  private static countRegexMatches(text: string, regex: RegExp): number {
    return (text.match(regex) || []).length;
  }

  private static capScore(score: number, min = 0, max = 100): number {
    return Math.max(min, Math.min(max, Math.round(score)));
  }

  // --- CORE ANALYSIS LOGIC ---

  static analyzeResume(resumeData: ParsedResume): AnalysisResult {
    const { text } = resumeData;
    const lowerCaseText = text.toLowerCase();
    
    const wordCount = this.countRegexMatches(text, /\b\w+\b/g);
    const keywordHits = this.countRegexMatches(lowerCaseText, new RegExp(`\\b(${this.TECH_KEYWORDS.join('|')})\\b`, 'g'));
    
    const metrics: AnalysisResult['metrics'] = {
      wordCount: wordCount,
      quantifiableResults: this.countRegexMatches(text, /\b\d+(\%|\+)?\b|\$\d+/g),
      actionVerbs: this.countRegexMatches(lowerCaseText, new RegExp(`\\b(${this.ACTION_VERBS.join('|')})\\b`, 'g')),
      keywordDensity: wordCount > 0 ? (keywordHits / wordCount) * 100 : 0,
    };

    const sections = this.analyzeSections(resumeData, metrics);
    const keywordScore = this.calculateKeywordScore(metrics.keywordDensity);

    const atsScore = this.calculateATSScore(keywordScore, sections.formatting);
    const overallScore = this.calculateOverallScore(sections, keywordScore);

    const recommendedRoles = this.getRecommendedRoles(lowerCaseText);
    const strengths = this.generateStrengths(sections, metrics, keywordScore);
    const improvements = this.generateImprovements(sections, metrics, keywordScore, resumeData);

    return {
      overallScore,
      atsScore,
      recommendedRoles,
      strengths,
      improvements,
      keywordMatches: keywordScore, // Use keywordMatches as expected by the component
      sections,
      metrics,
      candidateName: resumeData.name,
    };
  }
  
  private static calculateKeywordScore(density: number): number {
    if (density < 1.0) return 30 + density * 20;
    if (density > 7.0) return 75 - (density - 7.0) * 5;
    const peakDensity = 4.0;
    const score = 100 - Math.pow(density - peakDensity, 2) * 5;
    return this.capScore(score);
  }

  // UPDATED to return the new section structure
  private static analyzeSections(resumeData: ParsedResume, metrics: AnalysisResult['metrics']): AnalysisResult['sections'] {
    return {
      personalDetails: this.scorePersonalDetails(resumeData),
      experience: this.scoreExperience(resumeData, metrics),
      education: this.scoreSectionPresence(resumeData.text, /education|academic/i, 85, 40),
      skills: this.scoreSkills(resumeData),
      languages: this.scoreSectionPresence(resumeData.text, /languages/i, 90, 50),
      certificates: this.scoreSectionPresence(resumeData.text, /certifications|certificates/i, 90, 50),
      formatting: this.scoreFormatting(resumeData, metrics),
    };
  }

  // --- DETAILED SECTION SCORING ---

  private static scoreExperience(resumeData: ParsedResume, metrics: AnalysisResult['metrics']): number {
    if (!/experience|employment|history/i.test(resumeData.text)) return 20;
    
    let score = 40;
    score += Math.min(35, Math.log1p(metrics.actionVerbs) * 12);
    score += Math.min(30, Math.log1p(metrics.quantifiableResults) * 10);
    if ((resumeData.experience?.length || 0) > 1) {
        score += 5;
    }
    return this.capScore(score);
  }

  private static scoreSkills(resumeData: ParsedResume): number {
      if (!/skills|technologies|proficiencies/i.test(resumeData.text)) return 35;
      const numSkills = resumeData.skills?.length || 0;
      if (numSkills === 0) return 50;
      if (numSkills < 8) return 65;
      if (numSkills > 40) return 75;
      return 95;
  }
  
  private static scoreSectionPresence(text: string, regex: RegExp, scoreIfPresent: number, scoreIfAbsent: number): number {
      return regex.test(text) ? scoreIfPresent : scoreIfAbsent;
  }

  private static scoreFormatting(resumeData: ParsedResume, metrics: AnalysisResult['metrics']): number {
    let score = 50;
    const bulletPoints = this.countRegexMatches(resumeData.text, /[•-]\s/g);
    score += Math.min(40, bulletPoints * 2.5);

    if (metrics.wordCount > 750 || metrics.wordCount < 300) score -= 20;
    else if (metrics.wordCount > 600) score -= 10;
    
    const standardHeaders = ['summary', 'experience', 'education', 'skills'].filter(h => new RegExp(h, 'i').test(resumeData.text));
    score += standardHeaders.length * 3;

    return this.capScore(score);
  }

  // RENAMED from scoreContactInfo for clarity
  private static scorePersonalDetails(resumeData: ParsedResume): number {
    let score = 0;
    if (resumeData.name) score += 25;
    if (resumeData.email) score += 25;
    if (resumeData.phone) score += 25;
    if (/linkedin\.com\/in\//i.test(resumeData.text)) score += 25;
    return this.capScore(score);
  }

  // --- FINAL SCORE CALCULATIONS ---

  private static calculateATSScore(keywordScore: number, formattingScore: number): number {
    const score = (keywordScore * 0.65) + (formattingScore * 0.35);
    return this.capScore(score);
  }

  // UPDATED to use the new section weights
  private static calculateOverallScore(sections: AnalysisResult['sections'], keywordScore: number): number {
    const weights = {
      experience: 0.30,
      skills: 0.15,
      keywords: 0.15,
      education: 0.10,
      formatting: 0.10,
      personalDetails: 0.10,
      languages: 0.05,
      certificates: 0.05,
    };

    const score =
      sections.experience * weights.experience +
      sections.skills * weights.skills +
      keywordScore * weights.keywords +
      sections.education * weights.education +
      sections.formatting * weights.formatting +
      sections.personalDetails * weights.personalDetails +
      sections.languages * weights.languages +
      sections.certificates * weights.certificates;
      
    return this.capScore(score);
  }

  private static getRecommendedRoles(text: string): string[] {
    const roleScores: { [key: string]: number } = {};
    Object.entries(this.ROLE_MAPPINGS).forEach(([role, keywords]) => {
      const matches = keywords.filter(k => text.includes(k)).length;
      roleScores[role] = (matches / keywords.length) * 100;
    });
    return Object.entries(roleScores).sort(([, a], [, b]) => b - a).slice(0, 3).map(([role]) => role);
  }

  // --- QUALITATIVE FEEDBACK GENERATION ---

  private static generateStrengths(sections: AnalysisResult['sections'], metrics: AnalysisResult['metrics'], keywordScore: number): string[] {
    const strengths: string[] = [];
    if (sections.experience > 85) strengths.push('Compelling experience section that clearly demonstrates your capabilities.');
    if (metrics.quantifiableResults >= 5) strengths.push('Excellent use of quantifiable metrics to showcase tangible impact.');
    if (metrics.actionVerbs >= 10 && sections.experience > 70) strengths.push('Effectively uses strong action verbs to create a dynamic professional narrative.');
    if (sections.formatting > 85) strengths.push('Clean, professional formatting makes the resume highly readable for recruiters and ATS.');
    if (keywordScore > 80) strengths.push('Strong keyword optimization aligns well with industry roles and technologies.');
    if (sections.personalDetails === 100) strengths.push('Complete contact information ensures recruiters can easily get in touch.');
    if (strengths.length === 0 && sections.experience > 70) strengths.push('Solid descriptions of past roles form a strong professional history.');
    return strengths.slice(0, 3);
  }

  private static generateImprovements(sections: AnalysisResult['sections'], metrics: AnalysisResult['metrics'], keywordScore: number, resumeData: ParsedResume): string[] {
    const improvements: string[] = [];
    if (metrics.wordCount > 750) improvements.push('The resume is too long. Aim for a single page (400-600 words) by focusing on the most relevant achievements.');
    else if (metrics.wordCount < 300) improvements.push('The resume feels brief. Consider elaborating on your experiences and projects to provide a more complete picture of your skills.');
    
    if (sections.experience < 70 && metrics.quantifiableResults < 4) improvements.push('Elevate your experience section by incorporating more metrics (e.g., %, $, numbers) to show the concrete results of your work.');
    if (sections.experience < 70 && metrics.actionVerbs < 8) improvements.push('Strengthen your bullet points by beginning each one with a powerful action verb (e.g., "Developed," "Managed," "Optimized").');
    
    if (keywordScore < 65) improvements.push('Increase keyword relevance by tailoring your skills and experience to match terms found in target job descriptions.');
    
    if (sections.personalDetails < 100 && !/linkedin\.com\/in\//i.test(resumeData.text)) improvements.push('Include a link to your LinkedIn profile to provide a more comprehensive professional presence.');
    
    if (improvements.length === 0) improvements.push('Consider creating multiple versions of your resume, each tailored to the specific job you are applying for.');
    return improvements.slice(0, 4);
  }
}