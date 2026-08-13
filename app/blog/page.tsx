import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, Calendar, User, ArrowRight, Rss, BookOpen } from "lucide-react";
import { PublicNav } from "@/components/layout/public-nav";
import { Footer } from "@/components/layout/footer";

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
  },
];

export default function BlogPage() {
  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden bg-background">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[850px] h-[550px] bg-gradient-radial from-primary/10 via-primary/5 to-transparent rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute bottom-[200px] right-[-10%] w-[400px] h-[400px] bg-gradient-radial from-primary/5 to-transparent rounded-full blur-3xl -z-10 pointer-events-none" />
      <div
        className="absolute inset-0 opacity-[0.03] dark:opacity-[0.02] -z-20 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)`,
          backgroundSize: "32px 32px",
        }}
      />
      <PublicNav />

      <section className="relative pt-16 pb-12 md:pt-24 md:pb-16 lg:pt-32 lg:pb-20">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="text-center mb-12 animate-fade-up space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 dark:bg-primary/20 border border-primary/20 text-xs font-semibold tracking-wide text-primary uppercase">
              <BookOpen className="h-3.5 w-3.5" />
              Insights & Methodology
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight">
              The NexSolve Blog
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground/80 max-w-2xl mx-auto leading-relaxed">
              Explore resources, planning methodologies, and team metrics about structured
              problem-solving.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Post */}
      <section className="pb-16">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="max-w-5xl mx-auto">
            <Card className="bg-card/50 border border-border/40 overflow-hidden hover:shadow-sm hover:border-primary/20 transition-all duration-200 rounded-xl">
              <div className="md:flex">
                <div className="md:w-1/2 bg-muted/20 flex items-center justify-center p-12 relative border-r border-border/30">
                  <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 to-transparent pointer-events-none" />
                  <div className="text-center space-y-4 relative z-10">
                    <div className="h-20 w-20 bg-primary/10 rounded-xl flex items-center justify-center mx-auto border border-primary/5">
                      <Brain className="h-10 w-10 text-primary" />
                    </div>
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground/50">
                      Featured Article
                    </p>
                  </div>
                </div>
                <div className="md:w-1/2 p-8 flex flex-col justify-center space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 bg-primary/10 border border-primary/20 text-primary text-[10px] font-bold tracking-wider uppercase rounded-full">
                      Featured
                    </span>
                    <span className="text-xs font-medium text-muted-foreground/60 uppercase">
                      {blogPosts[0].category}
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold tracking-tight hover:text-primary transition-colors">
                    {blogPosts[0].title}
                  </h2>
                  <p className="text-sm text-muted-foreground/70 leading-relaxed">
                    {blogPosts[0].excerpt}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground/50">
                    <span className="flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5" />
                      {blogPosts[0].author}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      {blogPosts[0].date}
                    </span>
                  </div>
                  <Button className="w-fit font-semibold bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white cursor-pointer shadow-sm">
                    Read Article <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Article Grid */}
      <section className="py-12 pb-24">
        <div className="container mx-auto max-w-7xl px-4">
          <h2 className="text-2xl font-bold mb-8 text-center sm:text-left">Latest Articles</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
            {blogPosts.slice(1).map((post) => (
              <Card
                key={post.id}
                className="group flex flex-col bg-card/50 border border-border/40 hover:border-primary/20 hover:shadow-sm transition-all duration-200 rounded-xl overflow-hidden press-lift"
              >
                <div className="h-44 bg-muted/20 flex items-center justify-center border-b border-border/30 relative">
                  <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 to-transparent pointer-events-none" />
                  <Brain className="h-14 w-14 text-muted-foreground/20 group-hover:scale-105 transition-transform duration-300" />
                </div>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-4 mb-2">
                    <span className="text-xs font-semibold text-primary uppercase">
                      {post.category}
                    </span>
                    <span className="text-xs text-muted-foreground/60">{post.readTime}</span>
                  </div>
                  <CardTitle className="text-lg font-bold leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                    {post.title}
                  </CardTitle>
                  <CardDescription className="line-clamp-3 text-xs leading-relaxed mt-2">
                    {post.excerpt}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-end pt-3">
                  <div className="flex items-center justify-between border-t border-border/30 pt-4">
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground/50">
                      <User className="h-3.5 w-3.5" />
                      {post.author}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs font-bold hover:text-primary group/btn h-8"
                    >
                      Read{" "}
                      <ArrowRight className="ml-1 h-3.5 w-3.5 transition-transform group-hover/btn:translate-x-0.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-20 border-t border-border/40 bg-muted/30 dark:bg-muted/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="container mx-auto max-w-7xl px-4 relative z-10">
          <div className="max-w-2xl mx-auto text-center space-y-5">
            <Rss className="h-8 w-8 mx-auto text-primary" />
            <h2 className="text-3xl font-bold tracking-tight">Never Miss an Update</h2>
            <p className="text-sm text-muted-foreground/70 max-w-md mx-auto leading-relaxed">
              Subscribe for weekly problem-solving frameworks, product guides, and AI insights.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 max-w-md mx-auto pt-1">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-2.5 rounded-lg border border-border/60 bg-background/80 focus:border-primary focus:ring-2 focus:ring-primary/20 text-sm font-medium transition-all"
              />
              <Button className="h-11 px-6 font-semibold bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white cursor-pointer shadow-sm">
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
