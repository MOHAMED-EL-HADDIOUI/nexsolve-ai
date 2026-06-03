"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Sarah Johnson",
    role: "Product Manager at TechCorp",
    avatar: "/avatars/sarah.jpg",
    content:
      "NexSolve AI has transformed how our team approaches complex projects. We've reduced planning time by 60% and improved execution quality significantly.",
    rating: 5,
  },
  {
    name: "Michael Chen",
    role: "Startup Founder",
    avatar: "/avatars/michael.jpg",
    content:
      "As a solo founder, I was overwhelmed by everything I needed to do. NexSolve AI helped me break down my launch into manageable steps. We shipped in 3 months!",
    rating: 5,
  },
  {
    name: "Emily Rodriguez",
    role: "Engineering Lead",
    avatar: "/avatars/emily.jpg",
    content:
      "The AI-powered decomposition is incredibly accurate. It identifies dependencies and edge cases we would have missed. A must-have for technical planning.",
    rating: 5,
  },
  {
    name: "David Park",
    role: "Marketing Director",
    avatar: "/avatars/david.jpg",
    content:
      "We use NexSolve AI for campaign planning and it's been a game-changer. The structured approach helps us stay organized and hit our targets consistently.",
    rating: 5,
  },
  {
    name: "Lisa Thompson",
    role: "Consultant",
    avatar: "/avatars/lisa.jpg",
    content:
      "I recommend NexSolve AI to all my clients. It's like having a strategic advisor available 24/7. The ROI is incredible.",
    rating: 5,
  },
  {
    name: "James Wilson",
    role: "CTO at FinanceApp",
    avatar: "/avatars/james.jpg",
    content:
      "Our engineering team loves it. We use it for architecture planning, technical debt prioritization, and incident response. Invaluable tool.",
    rating: 5,
  },
];

export function Testimonials() {
  return (
    <section className="py-20 bg-muted/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Loved by Problem Solvers</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            See what professionals are saying about NexSolve AI
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                  ))}
                </div>
                <p className="text-muted-foreground mb-6">{testimonial.content}</p>
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={testimonial.avatar} alt={testimonial.name} />
                    <AvatarFallback>{testimonial.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold text-sm">{testimonial.name}</p>
                    <p className="text-xs text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
