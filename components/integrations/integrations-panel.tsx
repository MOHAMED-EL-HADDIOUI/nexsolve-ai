"use client";

import { useState, useCallback } from "react";
import { IntegrationCard } from "./integration-card";
import { useToast } from "@/components/ui/use-toast";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";

interface Integration {
  id: string;
  provider: string;
  active: boolean;
  metadata: Record<string, unknown>;
  createdAt: string;
}

interface IntegrationsPanelProps {
  initialIntegrations: Integration[];
}

const PROVIDERS = [
  {
    id: "SLACK",
    label: "Slack",
    description: "Send notifications to Slack channels",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
        <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zm1.271 0a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zm0 1.271a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312zm10.122 2.521a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zm-1.268 0a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522v6.312zm-2.523 10.122a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52zm0-1.268a2.527 2.527 0 0 1-2.52-2.523 2.526 2.526 0 0 1 2.52-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523h-6.313z" />
      </svg>
    ),
  },
  {
    id: "JIRA",
    label: "Jira",
    description: "Export problems as Jira issues",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 text-blue-500" fill="currentColor">
        <path d="M11.571 11.513H0a5.218 5.218 0 0 0 5.232 5.215h2.13v2.057A5.215 5.215 0 0 0 12.575 24V12.518a1.005 1.005 0 0 0-1.004-1.005zm5.723-5.756H5.736a5.215 5.215 0 0 0 5.215 5.214h2.129v2.058a5.218 5.218 0 0 0 5.215 5.214V6.762a1.005 1.005 0 0 0-1.001-1.005zm5.737-5.757H11.494a5.215 5.215 0 0 0 5.215 5.214h2.129V7.27A5.215 5.215 0 0 0 24 12.483V1.005A1.001 1.001 0 0 0 23.031 0z" />
      </svg>
    ),
  },
  {
    id: "LINEAR",
    label: "Linear",
    description: "Create Linear issues from problems",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
        <path d="M0 12.4L11.6 24l1.8-1.8L1.8 10.6 0 12.4zM.7 8.1l15.2 15.2 1.6-1.6L2.3 6.5.7 8.1zM2.4 4.4l17.2 17.2 1.4-1.4L3.8 3 2.4 4.4zM5.1 1.9l16.9 16.9 1.2-1.2L6.3.7 5.1 1.9zM8.3.3l15.4 15.4V12L10.9.3H8.3zm6.1 0l9.3 9.3V6.6L16.9.3h-2.5z" />
      </svg>
    ),
  },
  {
    id: "NOTION",
    label: "Notion",
    description: "Export problems to Notion pages",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
        <path d="M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.887l-15.177.887c-.56.047-.747.327-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.748 0-.935-.234-1.495-.933l-4.577-7.186v6.952L12.21 19s0 .84-1.168.84l-3.222.186c-.093-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.139c-.093-.514.28-.887.747-.933zM1.936 1.035l13.31-.98c1.634-.14 2.055-.047 3.082.7l4.249 2.986c.7.513.934.653.934 1.213v16.378c0 1.026-.373 1.634-1.68 1.726l-15.458.934c-.98.047-1.448-.093-1.962-.747l-3.129-4.06c-.56-.747-.793-1.306-.793-1.96V2.667c0-.839.374-1.54 1.447-1.632z" />
      </svg>
    ),
  },
];

export function IntegrationsPanel({ initialIntegrations }: IntegrationsPanelProps) {
  const [integrations, setIntegrations] = useState<Integration[]>(initialIntegrations);
  const { toast } = useToast();
  const searchParams = useSearchParams();

  useEffect(() => {
    const success = searchParams.get("success");
    const error = searchParams.get("error");
    if (success) {
      toast({ title: `${success} connected successfully` });
    } else if (error) {
      toast({ title: `Connection failed: ${error}`, variant: "destructive" });
    }
  }, [searchParams, toast]);

  const handleDisconnect = useCallback((id: string) => {
    setIntegrations((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const getIntegration = (provider: string) => integrations.find((i) => i.provider === provider);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {PROVIDERS.map((p) => (
        <IntegrationCard
          key={p.id}
          provider={p.id}
          label={p.label}
          description={p.description}
          icon={p.icon}
          integration={getIntegration(p.id)}
          onDisconnect={handleDisconnect}
        />
      ))}
    </div>
  );
}
