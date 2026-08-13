import { TemplateGallery } from "@/components/templates";
import { LayoutTemplate } from "lucide-react";

export default function TemplatesPage() {
  return (
    <div className="p-5 sm:p-6 lg:p-8 max-w-7xl mx-auto animate-fade-in">
      <div className="mb-8 space-y-1">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-primary/10">
            <LayoutTemplate className="h-5 w-5 text-primary" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Problem Templates</h1>
        </div>
        <p className="text-sm text-muted-foreground/70">
          Start with a proven framework. Choose from our library of templates to quickly structure
          your problem-solving process.
        </p>
      </div>
      <TemplateGallery />
    </div>
  );
}
