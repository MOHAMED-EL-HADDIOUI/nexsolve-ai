"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, Key, Globe, Cpu, DollarSign } from "lucide-react";

interface UserAIConfig {
  customAiProvider: string | null;
  customApiKey: string | null;
  customApiUrl: string | null;
  customApiModel: string | null;
  customInputCostPerM: number | null;
  customOutputCostPerM: number | null;
}

export function AiSettingsForm({ initialData }: { initialData: UserAIConfig | null }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const [provider, setProvider] = useState<string>(initialData?.customAiProvider || "");
  const [apiKey, setApiKey] = useState<string>(initialData?.customApiKey || "");
  const [apiUrl, setApiUrl] = useState<string>(initialData?.customApiUrl || "");
  const [apiModel, setApiModel] = useState<string>(initialData?.customApiModel || "");
  const [inputCost, setInputCost] = useState<string>(
    initialData?.customInputCostPerM?.toString() || ""
  );
  const [outputCost, setOutputCost] = useState<string>(
    initialData?.customOutputCostPerM?.toString() || ""
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Don't send the API key if it's still the masked placeholder
      const isMaskedKey = apiKey && apiKey.includes("••••");

      const response = await fetch("/api/user/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customAiProvider: provider || null,
          customApiKey: isMaskedKey ? undefined : apiKey || null,
          customApiUrl: apiUrl || null,
          customApiModel: apiModel || null,
          customInputCostPerM: inputCost ? parseFloat(inputCost) : null,
          customOutputCostPerM: outputCost ? parseFloat(outputCost) : null,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to save AI settings");
      }

      const data = await response.json();

      // Update the masked key if returned
      if (data.customApiKeyMasked) {
        setApiKey(data.customApiKeyMasked);
      }

      toast({
        title: "Configuration Saved",
        description: "Your custom AI settings have been successfully updated.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save AI settings.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Cpu className="h-5 w-5 text-primary" />
          Custom AI Provider Settings
        </CardTitle>
        <CardDescription>
          Configure your personal AI provider keys to override the default system settings.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSave} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="provider">AI Provider</Label>
            <select
              id="provider"
              value={provider}
              onChange={(e) => {
                setProvider(e.target.value);
                // Clear endpoint URL when switching if not compatible
                if (e.target.value !== "openai-compatible") {
                  setApiUrl("");
                }
              }}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="">System Default (.env)</option>
              <option value="anthropic">Anthropic Claude</option>
              <option value="openai">OpenAI API</option>
              <option value="google">Google Gemini</option>
              <option value="openai-compatible">
                OpenAI-Compatible (Nvidia NIM, DeepSeek, Ollama)
              </option>
            </select>
          </div>

          {provider && (
            <div className="space-y-4 pt-4 border-t border-muted">
              <div className="space-y-2">
                <Label htmlFor="apiKey" className="flex items-center gap-1">
                  <Key className="h-4 w-4" /> API Key
                </Label>
                <Input
                  id="apiKey"
                  type="password"
                  placeholder="Paste your API key here"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                />
              </div>

              {provider === "openai-compatible" && (
                <div className="space-y-2">
                  <Label htmlFor="apiUrl" className="flex items-center gap-1">
                    <Globe className="h-4 w-4" /> Endpoint Base URL
                  </Label>
                  <Input
                    id="apiUrl"
                    type="text"
                    placeholder="https://integrate.api.nvidia.com/v1"
                    value={apiUrl}
                    onChange={(e) => setApiUrl(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    For example, use <code>https://integrate.api.nvidia.com/v1</code> for Nvidia
                    NIM, or <code>http://localhost:11434/v1</code> for local Ollama.
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="model" className="flex items-center gap-1">
                  <Cpu className="h-4 w-4" /> Model Identifier (Optional)
                </Label>
                <Input
                  id="model"
                  type="text"
                  placeholder={
                    provider === "anthropic"
                      ? "claude-sonnet-4-20250514"
                      : provider === "openai"
                        ? "gpt-4-turbo-preview"
                        : provider === "google"
                          ? "gemini-2.5-flash"
                          : "model-name"
                  }
                  value={apiModel}
                  onChange={(e) => setApiModel(e.target.value)}
                />
              </div>

              {/* Custom cost overrides — shown for openai-compatible providers */}
              {provider === "openai-compatible" && (
                <div className="space-y-4 pt-4 border-t border-muted">
                  <div>
                    <Label className="flex items-center gap-1 mb-1">
                      <DollarSign className="h-4 w-4" /> Custom Token Costs (Optional)
                    </Label>
                    <p className="text-xs text-muted-foreground mb-3">
                      Set your own cost rates per 1M tokens. If left empty, the system default rate
                      ($3.00 / $15.00) will apply. Set both to <strong>0</strong> for self-hosted
                      models with no API cost.
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label htmlFor="inputCost" className="text-xs">
                          Input ($ / 1M tokens)
                        </Label>
                        <Input
                          id="inputCost"
                          type="number"
                          step="0.001"
                          min="0"
                          placeholder="e.g. 0.00"
                          value={inputCost}
                          onChange={(e) => setInputCost(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="outputCost" className="text-xs">
                          Output ($ / 1M tokens)
                        </Label>
                        <Input
                          id="outputCost"
                          type="number"
                          step="0.001"
                          min="0"
                          placeholder="e.g. 0.00"
                          value={outputCost}
                          onChange={(e) => setOutputCost(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save AI Configuration"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
