import {
  Tabs,
  TabsContent,
  TabsIndicator,
  TabsList,
  TabsTrigger,
} from "@/components/ui/base-ui-tabs";
import { Button } from "@/components/ui/button";
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from "@/components/ui/revola";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { Check, Copy } from "lucide-react";
import { usePostHog } from "posthog-js/react";

interface MCPDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const mcpConfig = {
  mcpServers: {
    shadcn: {
      command: "npx",
      args: ["-y", "shadcn@latest", "mcp"],
    },
  },
};

const registryConfig = {
  registries: {
    "@tweakcn": "https://tweakcn.com/r/themes/{name}.json",
  },
};

function ConfigBlock({
  config,
  children,
}: {
  config: typeof mcpConfig | typeof registryConfig;
  children: React.ReactNode;
}) {
  const { hasCopied, copyToClipboard } = useCopyToClipboard();
  const posthog = usePostHog();
  const snippet = JSON.stringify(config, null, 2);
  const isServer = "mcpServers" in config;

  const handleCopy = () => {
    copyToClipboard(snippet);
    if (isServer) posthog.capture("COPY_MCP_SETUP");
  };

  return (
    <div className="overflow-hidden rounded-lg border">
      <div className="bg-muted/50 flex items-center justify-between gap-2 border-b px-4 py-2">
        <div className="min-w-0 font-mono text-sm [overflow-wrap:anywhere]">{children}</div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleCopy}
          className="h-8 shrink-0"
          aria-label={`${hasCopied ? "Copied" : "Copy"} ${isServer ? "MCP server" : "registry"} configuration`}
        >
          {hasCopied ? <Check className="size-4" /> : <Copy className="size-4" />}
          <span className="hidden md:inline">{hasCopied ? "Copied" : "Copy"}</span>
        </Button>
      </div>
      <pre className="p-4 text-sm [overflow-wrap:anywhere] whitespace-pre-wrap">
        <code>{snippet}</code>
      </pre>
    </div>
  );
}

export function MCPDialog({ open, onOpenChange }: MCPDialogProps) {
  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent className="flex max-h-[90dvh] flex-col overflow-hidden shadow-lg sm:w-[calc(100%-2rem)] sm:max-w-2xl">
        <div className="min-h-0 space-y-4 overflow-y-auto p-4 pt-0 sm:p-6">
          <ResponsiveDialogHeader className="text-left">
            <ResponsiveDialogTitle>Set up MCP</ResponsiveDialogTitle>
            <ResponsiveDialogDescription>
              Merge both snippets into the files below. Keep your existing servers and registries.
            </ResponsiveDialogDescription>
          </ResponsiveDialogHeader>

          <Tabs defaultValue="cursor">
            <TabsList className="bg-background mb-2 inline-flex w-fit items-center justify-center rounded-full px-0">
              <TabsTrigger
                className="data-selected:text-secondary-foreground hover:text-muted-foreground/70 rounded-full"
                value="cursor"
              >
                Cursor
              </TabsTrigger>
              <TabsTrigger
                className="data-selected:text-secondary-foreground hover:text-muted-foreground/70 rounded-full"
                value="windsurf"
              >
                Windsurf
              </TabsTrigger>
              <TabsIndicator />
            </TabsList>

            <ConfigBlock config={mcpConfig}>
              <TabsContent value="cursor" className="contents">
                .cursor/mcp.json
              </TabsContent>
              <TabsContent value="windsurf" className="contents">
                .codeium/windsurf/mcp_config.json
              </TabsContent>
            </ConfigBlock>
          </Tabs>

          <p className="text-sm">
            Add <code>@tweakcn</code> to <code>registries</code> in your project’s components.json.
          </p>
          <ConfigBlock config={registryConfig}>components.json</ConfigBlock>
        </div>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
