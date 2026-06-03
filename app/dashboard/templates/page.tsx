import { TemplateGallery } from "@/components/templates";

export default function TemplatesPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Problem Templates</h1>
        <p className="text-muted-foreground">
          Start with a proven framework. Choose from our library of templates to quickly structure your problem-solving process.
        </p>
      </div>

      <TemplateGallery />
    </div>
  );
}
