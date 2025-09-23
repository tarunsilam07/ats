import React from 'react';
import { Card } from '@/components/ui/card';
import { ScoreCircle } from './ScoreCircle';
import { Progress } from '@/components/ui/progress';
import { 
  Target, 
  CheckCircle, 
  AlertTriangle, 
  TrendingUp,
  Briefcase
} from 'lucide-react';

// --- UPDATED INTERFACE ---
// Expanded to include all sections for a fully dynamic component.
interface AnalysisResult {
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
    formatting: number; // Keep formatting for potential future use
  };
}

interface ResumeAnalysisProps {
  analysis: AnalysisResult;
  candidateName?: string;
}

// --- HELPER COMPONENT ---
// Created to avoid repeating JSX for each section's progress bar.
const SectionScore = ({ title, score }: { title: string, score: number }) => (
  <div className="space-y-3">
    <div className="flex justify-between items-center">
      <span className="text-sm font-medium text-foreground capitalize">{title}</span>
      <span className={`text-sm font-semibold ${score === 100 ? 'text-success' : 'text-muted-foreground'}`}>{score}%</span>
    </div>
    <Progress value={score} className="h-2" />
  </div>
);

export const ResumeAnalysis: React.FC<ResumeAnalysisProps> = ({ 
  analysis, 
  candidateName = "Candidate" 
}) => {

  // --- DYNAMIC LOGIC ---

  const getGradeFromScore = (score: number) => {
    if (score >= 90) return 'A+';
    if (score >= 85) return 'A';
    if (score >= 80) return 'A-';
    if (score >= 75) return 'B+';
    if (score >= 70) return 'B';
    return 'C+';
  };

  // Dynamic feedback for the ATS section based on the score
  const getAtsStatus = (score: number) => {
    if (score >= 85) return { title: 'Excellent Optimization', message: 'Your resume is highly optimized and aligns perfectly with the key requirements for this role. Great job!' };
    if (score >= 70) return { title: 'Strong Match', message: 'Your resume aligns well with the job requirements. It includes many keywords that recruiters and ATS will look for.' };
    if (score >= 50) return { title: 'Good Foundation', message: 'Your resume partly matches the job requirements. Keep tailoring your skills and experience to better fit the role.' };
    return { title: 'Needs Improvement', message: 'Your resume requires significant tailoring. Focus on adding keywords from the job description to improve your match score.' };
  };
  const atsStatus = getAtsStatus(analysis.atsScore);

  // Use the actual section scores from the analysis object
  const sectionScores = [
    { title: 'personalDetails', score: analysis.sections.personalDetails },
    { title: 'experience', score: analysis.sections.experience },
    { title: 'education', score: analysis.sections.education },
    { title: 'skills', score: analysis.sections.skills },
    { title: 'languages', score: analysis.sections.languages },
    { title: 'certificates', score: analysis.sections.certificates },
  ];

  // Calculate the average match score dynamically
  const averageMatchScore = Math.round(
    sectionScores.reduce((acc, s) => acc + s.score, 0) / sectionScores.length
  );

  // Calculate circumference for the SVG progress circle for accuracy
  const circumference = 2 * Math.PI * 40; // 2 * pi * radius

  return (
    <div className="space-y-8 fade-in-up">
      {/* Header with Overall Score */}
      <Card className="card-gradient p-8 neural-glow">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="text-center lg:text-left">
            <h2 className="text-3xl font-bold text-foreground mb-2">
              Your resume scored an <span className="text-success">{getGradeFromScore(analysis.overallScore)}</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl">
              Great work, {candidateName}! Your resume shows strong potential. Review our detailed analysis 
              below to make it even more compelling for recruiters and ATS systems.
            </p>
          </div>
          <div className="flex-shrink-0">
            <ScoreCircle score={analysis.overallScore} size="lg" />
          </div>
        </div>
      </Card>

      {/* ATS Compatibility - Now fully dynamic */}
      <Card className="card-gradient p-6 glassmorphism border-primary/20">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
            <Target className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-foreground">ATS Optimization</h3>
            {/* Use the first recommended role for context */}
            <p className="text-sm text-muted-foreground">Target Role: {analysis.recommendedRoles[0] || 'Recommended Role'}</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Side - Progress Circle and Status */}
          <div className="space-y-6">
            <div className="flex items-center justify-center">
              <div className="relative w-32 h-32">
                <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" stroke="hsl(var(--muted))" strokeWidth="8" fill="none" className="opacity-20" />
                  {/* Progress circle uses dynamic values now */}
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="#f59e0b"
                    strokeWidth="8"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={`${(circumference * analysis.atsScore) / 100} ${circumference}`}
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-success">{analysis.atsScore}%</div>
                    <div className="text-xs text-muted-foreground">Optimized</div>
                  </div>
                </div>
              </div>
              
              {/* Decorative Elements */}
              <div className="ml-8 text-muted-foreground">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 border-2 border-muted-foreground/30 rounded"></div>
                  <div className="w-6 h-1 bg-muted-foreground/30"></div>
                  <div className="w-4 h-4 rounded-full bg-muted-foreground/30"></div>
                </div>
                <div className="mt-2 w-12 h-8 border-2 border-muted-foreground/30 rounded-sm relative">
                  <div className="absolute inset-1 border border-muted-foreground/30 rounded-sm"></div>
                </div>
              </div>
            </div>
            
            {/* Dynamic title and message based on score */}
            <div className="text-center space-y-3">
              <h4 className="text-lg font-semibold text-foreground">{atsStatus.title}</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {atsStatus.message}
              </p>
            </div>
          </div>
          
          {/* Right Side - Categories are now generated dynamically */}
          <div className="space-y-4">
            {sectionScores.map(section => (
              <SectionScore key={section.title} title={section.title.replace('Details', ' Details')} score={section.score} />
            ))}
            
            {/* Total match score is now calculated */}
            <div className="mt-6 p-4 bg-muted/20 rounded-lg">
              <p className="text-xs text-muted-foreground">
                Great! Now you know your resume matches {averageMatchScore}% of the job requirements.
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Best Matching Roles */}
      <Card className="card-gradient p-8 border-primary/20 bg-gradient-to-br from-background/80 to-background/60 backdrop-blur-xl group hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-xl flex items-center justify-center border border-amber-500/30">
            <Briefcase className="w-6 h-6 text-amber-500" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-foreground">Best Matching Roles</h3>
            <p className="text-sm text-muted-foreground">
              Based on your experience and skills profile
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          {analysis.recommendedRoles.map((role, index) => (
            <div
              key={index}
              onClick={() => {
                const card = document.getElementById(`role-card-${index}`);
                if (card) {
                  card.classList.add('lightning-effect');
                  setTimeout(() => card.classList.remove('lightning-effect'), 600);
                }
              }}
              id={`role-card-${index}`}
              className="relative group/card cursor-pointer transform hover:scale-105 transition-all duration-300"
            >
              <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-sm border border-slate-600/30 rounded-2xl p-4 text-center hover:bg-gradient-to-br hover:from-primary/10 hover:to-primary/5 hover:border-primary/40 transition-all duration-300 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-400/0 via-blue-300/0 to-cyan-400/0 rounded-2xl opacity-0 group-hover/card:opacity-100 transition-opacity duration-300"></div>
                <div className="relative z-10">
                  <div className="text-sm font-semibold text-foreground mb-1">{role}</div>
                  <div className="text-xs text-muted-foreground">Click to explore</div>
                </div>
                <div className="absolute inset-0 rounded-2xl border-2 border-transparent group-hover/card:border-primary/50 transition-colors duration-300"></div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Strengths and Improvements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="card-gradient p-8 bg-gradient-to-br from-emerald-950/20 to-green-950/20 border-emerald-500/20 group hover:shadow-2xl hover:shadow-emerald-500/10 transition-all duration-500">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500/20 to-green-500/20 rounded-xl flex items-center justify-center border border-emerald-500/30">
              <CheckCircle className="w-6 h-6 text-emerald-500" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-foreground">Key Strengths</h3>
              <p className="text-sm text-muted-foreground">What's working well in your resume</p>
            </div>
          </div>
          <div className="space-y-6">
            {analysis.strengths.map((strength, index) => (
              <div
                key={index}
                onClick={() => {
                  const item = document.getElementById(`strength-${index}`);
                  if (item) {
                    item.classList.add('lightning-effect');
                    setTimeout(() => item.classList.remove('lightning-effect'), 600);
                  }
                }}
                id={`strength-${index}`}
                className="group/item cursor-pointer p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/10 hover:bg-emerald-500/10 hover:border-emerald-500/30 transition-all duration-300"
              >
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-emerald-500/20 rounded-full flex items-center justify-center flex-shrink-0 group-hover/item:scale-110 transition-transform duration-300">
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="flex-1">
                    <span className="text-sm font-medium text-foreground leading-relaxed">{strength}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="card-gradient p-8 bg-gradient-to-br from-amber-950/20 to-orange-950/20 border-amber-500/20 group hover:shadow-2xl hover:shadow-amber-500/10 transition-all duration-500">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-xl flex items-center justify-center border border-amber-500/30">
              <TrendingUp className="w-6 h-6 text-amber-500" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-foreground">Priority Improvements</h3>
              <p className="text-sm text-muted-foreground">Action items to boost your score</p>
            </div>
          </div>
          <div className="space-y-6">
            {analysis.improvements.map((improvement, index) => (
              <div
                key={index}
                onClick={() => {
                  const item = document.getElementById(`improvement-${index}`);
                  if (item) {
                    item.classList.add('lightning-effect');
                    setTimeout(() => item.classList.remove('lightning-effect'), 600);
                  }
                }}
                id={`improvement-${index}`}
                className="group/item cursor-pointer p-4 rounded-xl bg-amber-500/5 border border-amber-500/10 hover:bg-amber-500/10 hover:border-amber-500/30 transition-all duration-300"
              >
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-amber-500/20 rounded-full flex items-center justify-center flex-shrink-0 group-hover/item:scale-110 transition-transform duration-300">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                  </div>
                  <div className="flex-1">
                    <span className="text-sm font-medium text-foreground leading-relaxed">{improvement}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};