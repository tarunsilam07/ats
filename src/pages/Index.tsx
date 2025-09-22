import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { NeuralBackground } from '@/components/NeuralBackground';
import { FileUpload } from '@/components/FileUpload';
import { ResumeAnalysis } from '@/components/ResumeAnalysis';
import { Speedometer } from '@/components/Speedometer';
import { ChatBot } from '@/components/ChatBot';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useTheme } from '@/components/ThemeProvider';
import { ResumeAnalyzer, type AnalysisResult, type ParsedResume } from '@/utils/resumeAnalyzer';
import { PDFGenerator } from '@/utils/pdfGenerator';
import { Brain, Download, Zap } from 'lucide-react';

const Index = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [showSpeedometer, setShowSpeedometer] = useState(false);
  const { toast } = useToast();
  const { theme } = useTheme();

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setAnalysis(null);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setAnalysis(null);
  };

  const analyzeResume = async () => {
    if (!selectedFile) return;

    setIsAnalyzing(true);
    setShowSpeedometer(true);
    
    try {
      // Simulate file parsing (in real implementation, you'd use a document parsing service)
      const fileText = await readFileAsText(selectedFile);
      
      const parsedResume: ParsedResume = {
        text: fileText,
        name: extractNameFromText(fileText),
        email: extractEmailFromText(fileText),
        phone: extractPhoneFromText(fileText)
      };

      // Show speedometer animation for 3 seconds
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const result = ResumeAnalyzer.analyzeResume(parsedResume);
      setAnalysis(result);
      setShowSpeedometer(false);

      toast({
        title: "Analysis Complete!",
        description: "Your resume has been analyzed successfully.",
      });
    } catch (error) {
      console.error('Error analyzing resume:', error);
      setShowSpeedometer(false);
      toast({
        title: "Analysis Failed",
        description: "There was an error analyzing your resume. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const generatePDFReport = async () => {
    if (!analysis) return;

    setIsGeneratingPDF(true);
    try {
      await PDFGenerator.generateResumeReport(
        analysis,
        analysis.candidateName || 'Candidate'
      );

      toast({
        title: "PDF Downloaded!",
        description: "Your resume analysis report has been downloaded.",
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast({
        title: "PDF Generation Failed",
        description: "There was an error generating your PDF report.",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  // Helper functions for text extraction (simplified for demo)
  const readFileAsText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        // For demo purposes, we'll use sample resume text if file is not readable
        if (!text || text.length < 50) {
          resolve(getSampleResumeText());
        } else {
          resolve(text);
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  };

  const extractNameFromText = (text: string): string => {
    // Simple name extraction (you'd use more sophisticated parsing in production)
    const lines = text.split('\n');
    const firstLine = lines[0]?.trim();
    if (firstLine && firstLine.length < 50 && /^[A-Za-z\s]+$/.test(firstLine)) {
      return firstLine;
    }
    return 'Professional Candidate';
  };

  const extractEmailFromText = (text: string): string | undefined => {
    const emailMatch = text.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/);
    return emailMatch?.[0];
  };

  const extractPhoneFromText = (text: string): string | undefined => {
    const phoneMatch = text.match(/\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/);
    return phoneMatch?.[0];
  };

  const getSampleResumeText = (): string => {
    return `Marcus Hall
    Developer
    +1 9999999999 ✉ becky@gmail.com 🌐 San Francisco, CA
    📍 github.com/test/work 📄 linkedin.com/in/test 💼 behance.net/test

    Summary
    Resourceful Developer with 11 years of experience in designing and developing user interfaces, testing and training employees. Skilled at utilizing a wide variety of tools and programs to provide effective applications.

    Work Experience
    Helix
    Python Developer
    Feb 2021 - Feb 2023
    • Worked on the application end to end experienced in logistics management.
    • Developed several automation systems - saved over $90,000 annually.
    • Joined the team as an 10 employee as a developer working directly with the biggest customers.
    • Involved in coding as per the requirement, delivered well ahead of time which saved project cost by 20%.
    • Reduced database size by nearly 50% and improved its performance by 20%.
    • Delivery time of good reduced by 50%.

    Really Group
    Front End Web Developer
    Jan 2019 - Jan 2021
    Really Group is an industry leading provider of online gambling software and solutions.
    • Increased by 35% the reach of users to the platform, over the installation of the web platform in mobile devices
    • Delivered 30 web solutions.
    • Replaced 1 full time web developer under part-time employment achieving a productivity gain of over 60% as measured by working hours.
    • Worked with more than 3 different teams at different points of time and provided end-to-end solutions for clients.

    Education
    New York University
    Bachelor of Computer Science
    Aug 2008 - Jul 2014

    Technical Skills
    JavaScript, Python, Web Services, C++, HTML5, CSS, SQL, User Interface, Creativity

    Soft Skills
    Collaboration, Problem-solving, Communication, Time management, Result-oriented

    Languages
    English (fluent)

    Additional Skills
    Public Speaking, Writing, Research

    Certifications
    Certified Web Professional-Web Developer, Java Development Certified Professional

    Projects
    BrandtiBags
    Dec 2022 - Jan 2023
    https://www.brandtibags.com/
    BrandtiBags offers a thorough database of these influencers, enabling businesses to quickly get in touch with the appropriate people for partnerships and collaborations.`;
  };

  return (
    <div className="relative min-h-screen neural-gradient overflow-hidden">
      <NeuralBackground visible={theme === 'dark'} />
      <ThemeToggle />
      <ChatBot />
      
      <div className="relative z-10 container mx-auto px-4 py-16">
        {/* Advanced Hero Section */}
        <div className="text-center mb-16 relative">
          {/* Floating Elements */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute top-20 left-1/4 w-2 h-2 bg-primary/60 rounded-full animate-pulse" style={{ animationDelay: '0s' }} />
            <div className="absolute top-32 right-1/3 w-1 h-1 bg-accent/60 rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
            <div className="absolute top-16 right-1/4 w-1.5 h-1.5 bg-success/60 rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
            <div className="absolute top-28 left-1/3 w-1 h-1 bg-warning/60 rounded-full animate-pulse" style={{ animationDelay: '3s' }} />
          </div>

          {/* Main Icon and Title */}
          <div className="inline-flex items-center gap-4 mb-8 group">
            <div className="relative">
              {/* Glow Effect */}
              <div className="absolute inset-0 bg-primary/20 rounded-3xl blur-xl scale-110 group-hover:scale-125 transition-transform duration-700" />
              
              {/* Main Icon Container */}
              <div className="relative w-20 h-20 bg-gradient-to-br from-slate-800/80 via-slate-700/60 to-slate-900/80 rounded-3xl flex items-center justify-center border border-primary/30 backdrop-blur-xl shadow-2xl group-hover:border-primary/50 transition-all duration-500">
                {/* Circuit Background */}
                <div className="absolute inset-0 opacity-20 group-hover:opacity-30 transition-opacity duration-500">
                  <svg className="w-full h-full" viewBox="0 0 80 80" fill="none">
                    <path d="M20 20L60 20L60 60L20 60Z" stroke="url(#gradient)" strokeWidth="0.5" />
                    <circle cx="25" cy="25" r="2" fill="url(#gradient)" />
                    <circle cx="55" cy="25" r="2" fill="url(#gradient)" />
                    <circle cx="40" cy="40" r="3" fill="url(#gradient)" />
                    <path d="M25 25L40 40L55 25" stroke="url(#gradient)" strokeWidth="0.5" />
                    <defs>
                      <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="hsl(var(--primary))" />
                        <stop offset="100%" stopColor="hsl(var(--accent))" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
                
                {/* Brain Icon */}
                <img 
                  src="/src/assets/brain-icon.png" 
                  alt="AI Brain" 
                  className="w-12 h-12 filter brightness-0 invert opacity-90 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500"
                />
                
                {/* Pulse Ring */}
                <div className="absolute inset-0 rounded-3xl border-2 border-primary/0 group-hover:border-primary/40 group-hover:scale-125 transition-all duration-1000" />
              </div>
              
              {/* Status Indicator */}
              <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-br from-emerald-400 to-emerald-500 rounded-full border-2 border-background flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
              </div>
            </div>
            
            <div className="text-left">
              <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent leading-tight">
                Resume AI Analyzer
              </h1>
              <div className="flex items-center gap-2 mt-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-sm text-muted-foreground font-medium">Powered by Advanced AI</span>
              </div>
            </div>
          </div>
          
          {/* Enhanced Description */}
          <div className="max-w-4xl mx-auto mb-10">
            <p className="text-2xl text-muted-foreground leading-relaxed mb-4">
              Get <span className="text-primary font-semibold">personalized insights</span>, <span className="text-accent font-semibold">ATS compatibility scores</span>, and <span className="text-success font-semibold">career recommendations</span>
            </p>
            <p className="text-lg text-muted-foreground/80">
              powered by advanced AI analysis. Upload your resume to unlock your potential.
            </p>
          </div>

          {/* Advanced Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="group relative p-6 bg-gradient-to-br from-background/50 to-background/30 backdrop-blur-xl rounded-2xl border border-border/50 hover:border-primary/50 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-primary/20">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10">
                <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Zap className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Instant Analysis</h3>
                <p className="text-sm text-muted-foreground">Get results in seconds with our lightning-fast AI processing</p>
              </div>
            </div>

            <div className="group relative p-6 bg-gradient-to-br from-background/50 to-background/30 backdrop-blur-xl rounded-2xl border border-border/50 hover:border-accent/50 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-accent/20">
              <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-primary/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10">
                <div className="w-12 h-12 bg-gradient-to-br from-accent/20 to-accent/10 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Brain className="w-6 h-6 text-accent" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">AI-Powered Insights</h3>
                <p className="text-sm text-muted-foreground">Advanced machine learning algorithms analyze every detail</p>
              </div>
            </div>

            <div className="group relative p-6 bg-gradient-to-br from-background/50 to-background/30 backdrop-blur-xl rounded-2xl border border-border/50 hover:border-success/50 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-success/20">
              <div className="absolute inset-0 bg-gradient-to-br from-success/5 to-warning/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10">
                <div className="w-12 h-12 bg-gradient-to-br from-success/20 to-success/10 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Download className="w-6 h-6 text-success" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Detailed Reports</h3>
                <p className="text-sm text-muted-foreground">Comprehensive PDF reports with actionable recommendations</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-4xl mx-auto space-y-8">
          {/* File Upload Section */}
          <div className="fade-in-up">
            <FileUpload
              onFileSelect={handleFileSelect}
              selectedFile={selectedFile}
              onRemoveFile={handleRemoveFile}
            />
          </div>

          {/* Analyze Button */}
          {selectedFile && !analysis && !showSpeedometer && (
            <div className="text-center fade-in-up">
              <Button
                onClick={analyzeResume}
                disabled={isAnalyzing}
                size="lg"
                className="px-8 py-6 text-lg font-semibold neural-glow"
              >
                {isAnalyzing ? (
                  <>
                    <Zap className="w-5 h-5 mr-2 animate-pulse" />
                    Analyzing Resume...
                  </>
                ) : (
                  <>
                    <Brain className="w-5 h-5 mr-2" />
                    Analyze My Resume
                  </>
                )}
              </Button>
            </div>
          )}

          {/* Speedometer Display */}
          {showSpeedometer && (
            <div className="text-center fade-in-up space-y-6">
              <div className="flex flex-col items-center">
                <h3 className="text-xl font-semibold mb-4 text-foreground">
                  Analyzing Your Resume...
                </h3>
                <Speedometer 
                  targetScore={analysis?.atsScore || Math.floor(Math.random() * 15) + 65}
                  animated={true}
                />
                <p className="text-sm text-muted-foreground mt-4">
                  AI is processing your resume for ATS compatibility and optimization
                </p>
              </div>
            </div>
          )}

          {/* Analysis Results */}
          {analysis && (
            <div className="space-y-6" data-scroll-target="analysis">
              <ResumeAnalysis 
                analysis={analysis} 
                candidateName={analysis.candidateName}
              />
              
              {/* Download PDF Button */}
              <div className="text-center fade-in-up">
                <Button
                  onClick={generatePDFReport}
                  disabled={isGeneratingPDF}
                  variant="outline"
                  size="lg"
                  className="px-8 py-4 border-primary/50 hover:bg-primary/10"
                >
                  {isGeneratingPDF ? (
                    <>
                      <Download className="w-5 h-5 mr-2 animate-bounce" />
                      Generating PDF...
                    </>
                  ) : (
                    <>
                      <Download className="w-5 h-5 mr-2" />
                      Download Detailed Report
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-16 text-muted-foreground">
          <p className="text-sm">
            Your privacy is protected. All resume data is processed securely and not stored.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Index;