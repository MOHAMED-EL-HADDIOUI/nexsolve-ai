import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, Calendar, User, ArrowRight, Rss, BookOpen, Sparkles } from "lucide-react";
import { PublicNav } from "@/components/public-nav";
import { Footer } from "@/components/footer";

const blogPosts = [
  {
    id: 1,
    title: "10 Problem-Solving Frameworks Every Leader Should Know",
    excerpt:
      "Discover the most effective frameworks for breaking down complex challenges and making better decisions.",
    author: "Sarah Johnson",
    date: "May 15, 2024",
    category: "Strategy",
    readTime: "8 min read",
    image: "/blog/problem-solving.jpg",
  },
  {
    id: 2,
    title: "How AI is Transforming Strategic Planning",
    excerpt:
      "Explore how artificial intelligence is revolutionizing the way organizations approach strategic planning and execution.",
    author: "Michael Chen",
    date: "May 12, 2024",
    category: "AI & Technology",
    readTime: "6 min read",
    image: "/blog/ai-planning.jpg",
  },
  {
    id: 3,
    title: "Case Study: How TechStart Launched Their MVP in 3 Months",
    excerpt:
      "A detailed look at how a startup used structured problem-solving to accelerate their product launch.",
    author: "Emily Rodriguez",
    date: "May 8, 2024",
    category: "Case Studies",
    readTime: "10 min read",
    image: "/blog/case-study.jpg",
  },
  {
    id: 4,
    title: "The Art of Breaking Down Complex Problems",
    excerpt:
      "Learn the techniques used by top consultants to decompose seemingly impossible challenges into solvable pieces.",
    author: "David Park",
    date: "May 5, 2024",
    category: "Methodology",
    readTime: "7 min read",
    image: "/blog/decomposition.jpg",
  },
  {
    id: 5,
    title: "5 Signs Your Team Needs Better Problem-Solving Tools",
    excerpt:
      "Identify the warning signs that indicate your team could benefit from structured problem-solving approaches.",
    author: "Lisa Thompson",
    date: "May 1, 2024",
    category: "Team Management",
    readTime: "5 min read",
    image: "/blog/team-tools.jpg",
  },
  {
    id: 6,
    title: "From Chaos to Clarity: A Problem-Solving Journey",
    excerpt:
      "One founder's story of how structured thinking transformed their approach to building a successful startup.",
    author: "James Wilson",
    date: "April 28, 2024",
    category: "Entrepreneurship",
    readTime: "9 min read",
    image: "/blog/journey.jpg",
  },
];

const categories = ["All", "Strategy", "AI & Technology", "Case Studies", "Methodology", "Team Management", "Entrepreneurship"];

export default function BlogPage() {
  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden bg-background">
      {/* Background blobs */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[850px] h-[550px] bg-gradient-radial from-primary/10 via-primary/5 to-transparent rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute bottom-[200px] right-[-10%] w-[400px] h-[400px] bg-gradient-radial from-primary/5 to-transparent rounded-full blur-3xl -z-10 pointer-events-none" />

      {/* Global dot grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.03] dark:opacity-[0.02] -z-20 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)`,
          backgroundSize: "32px 32px",
        }}
      />

      <PublicNav />

      {/* ── Blog Hero ── */}
      <section className="relative pt-16 pb-12 md:pt-24 md:pb-16 lg:pt-32 lg:pb-20">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="text-center mb-12 animate-fade-up space-y-4">
            <div className="inline-flex items-center gap-2.5 px-4.5 py-2 rounded-full bg-primary/10 dark:bg-primary/20 border border-primary/20 text-xs font-semibold tracking-wide text-primary uppercase select-none">
              <BookOpen className="h-3.5 w-3.5" />
              Insights & Methodology
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight font-mono">
              The NexSolve Blog
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Explore resources, planning methodologies, and real team metrics about structured problem-solving.
            </p>
          </div>
        </div>
      </section>

      {/* ── Categories Filter ── */}
      <section className="py-6 border-b border-border/40 bg-muted/20 backdrop-blur-sm">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="flex flex-wrap gap-2 justify-center select-none">
            {categories.map((category) => (
              <Button
                key={category}
                variant={category === "All" ? "default" : "outline"}
                size="sm"
                className="h-8.5 text-xs font-semibold rounded-lg transition-all cursor-pointer"
              >
                {category}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Post Card ── */}
      <section className="py-16">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="max-w-5xl mx-auto">
            <Card className="bg-card/60 backdrop-blur-sm border border-border/40 overflow-hidden hover:shadow-lg hover:border-primary/20 transition-all duration-300 rounded-2xl cursor-pointer">
              <div className="md:flex">
                <div className="md:w-1/2 bg-muted/40 dark:bg-muted/10 flex items-center justify-center p-12 relative border-r border-border/40">
                  {/* Decorative background glow inside featured block */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 to-transparent pointer-events-none" />
                  <div className="text-center space-y-4 relative z-10">
                    <div className="h-24 w-24 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto border border-primary/5 shadow-md shadow-primary/5">
                      <Brain className="h-12 w-12 text-primary animate-pulse" />
                    </div>
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60 font-mono">Featured Article</p>
                  </div>
                </div>
                <div className="md:w-1/2 p-8.5 flex flex-col justify-center space-y-5">
                  <div className="flex items-center gap-2.5">
                    <span className="px-2.5 py-0.5 bg-primary/10 border border-primary/20 text-primary text-[10px] font-bold tracking-wider uppercase rounded-full">
                      Featured
                    </span>
                    <span className="text-xs font-bold font-mono tracking-wide text-muted-foreground uppercase">{blogPosts[0].category}</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight font-mono hover:text-primary transition-colors">
                    {blogPosts[0].title}
                  </h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {blogPosts[0].excerpt}
                  </p>
                  <div className="flex items-center gap-4 text-xs font-semibold text-muted-foreground/60 font-mono">
                    <div className="flex items-center gap-1.5">
                      <User className="h-4 w-4" />
                      <span>{blogPosts[0].author}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4" />
                      <span>{blogPosts[0].date}</span>
                    </div>
                  </div>
                  <Button className="w-fit h-10.5 font-semibold bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white cursor-pointer shadow-md hover:shadow-lg shadow-indigo-500/10 transition-all">
                    Read Article <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* ── Latest Articles Grid ── */}
      <section className="py-12 pb-24">
        <div className="container mx-auto max-w-7xl px-4">
          <h2 className="text-2xl font-bold mb-8 font-mono tracking-tight text-center sm:text-left">Latest Articles</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto stagger-children">
            {blogPosts.slice(1).map((post) => (
              <Card
                key={post.id}
                className="group flex flex-col bg-card/60 backdrop-blur-sm border border-border/40 hover:border-primary/20 hover:shadow-lg transition-all duration-300 rounded-2xl cursor-pointer overflow-hidden transform hover:-translate-y-1"
              >
                <div className="h-48 bg-muted/40 dark:bg-muted/10 flex items-center justify-center border-b border-border/40 relative">
                  <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 to-transparent pointer-events-none" />
                  <Brain className="h-16 w-16 text-muted-foreground/15 group-hover:scale-105 transition-transform duration-300" />
                </div>
                <CardHeader className="pb-3.5">
                  <div className="flex items-center justify-between gap-4 mb-2">
                    <span className="text-xs font-bold font-mono tracking-wide text-primary uppercase">{post.category}</span>
                    <span className="text-xs font-semibold text-muted-foreground/70 font-mono">{post.readTime}</span>
                  </div>
                  <CardTitle className="text-lg font-bold font-mono leading-snug line-clamp-2 group-hover:text-primary transition-colors duration-200">
                    {post.title}
                  </CardTitle>
                  <CardDescription className="line-clamp-3 text-xs leading-relaxed mt-2.5">
                    {post.excerpt}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-end pt-3">
                  <div className="flex items-center justify-between border-t border-border/40 pt-4.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground/60 font-mono">
                      <User className="h-3.5 w-3.5" />
                      <span>{post.author}</span>
                    </div>
                    <Button variant="ghost" size="sm" className="text-xs font-bold hover:text-primary cursor-pointer group/btn h-8.5">
                      Read More
                      <ArrowRight className="ml-1.5 h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── Newsletter Section ── */}
      <section className="py-20 border-t border-border/40 bg-muted/30 dark:bg-muted/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="container mx-auto max-w-7xl px-4 relative z-10">
          <div className="max-w-2xl mx-auto text-center space-y-6">
            <Rss className="h-10 w-10 mx-auto text-primary animate-pulse" />
            <h2 className="text-3xl font-bold font-mono tracking-tight">Never Miss an Update</h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
              Subscribe to the NexSolve newsletter queue for weekly problem-solving frameworks, product guides, and AI configurations insights.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 max-w-md mx-auto pt-2">
              <input
                type="email"
                placeholder="Enter your email address"
                className="flex-1 px-4 py-2.5 rounded-lg border border-border/60 bg-background/80 focus:border-primary focus:ring-2 focus:ring-primary/20 text-sm font-medium transition-all"
                required
              />
              <Button className="h-11 px-6 font-semibold bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white cursor-pointer shadow-md shadow-indigo-500/10">
                Subscribe
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
