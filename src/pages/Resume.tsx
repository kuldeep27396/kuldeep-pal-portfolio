import { Download, ExternalLink } from "lucide-react";
import { Layout, PageHeader } from "@/components/layout/Layout";
import { PageMeta } from "@/components/PageMeta";
import { Button } from "@/components/ui/button";

const resumeUrl =
  "https://2aadxqrvwumqaun6.public.blob.vercel-storage.com/Kuldeep_Pal_Resume_8_Years.pdf";

const Resume = () => {
  return (
    <Layout>
      <PageMeta
        title="Resume"
        description="Kuldeep Pal’s resume — intentionally unlisted."
        path="/resume"
        noindex
      />
      <div className="px-4 sm:px-6">
        <div className="mx-auto w-full max-w-6xl">
          <PageHeader
            backLink
            title="Resume"
            lede="This page is intentionally unlisted and is not linked anywhere on the public portfolio. Anyone with the direct link can view or download the resume."
          />

          <section className="rounded-2xl bg-card p-6 shadow-soft sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Open the PDF in a new tab, or keep a copy.
              </p>
              <div className="flex shrink-0 flex-wrap gap-3">
                {/* 4px less beside the icon than beside the words: a glyph box carries its own whitespace */}
                <Button asChild className="pl-3 pr-4">
                  <a href={resumeUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    Open PDF
                    <span className="sr-only">(opens in new tab)</span>
                  </a>
                </Button>
                <Button variant="outline" asChild className="pl-3 pr-4">
                  <a href={resumeUrl} download>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download
                  </a>
                </Button>
              </div>
            </div>

            {/* An A4 page is unreadable at phone width — the buttons above are the mobile path */}
            <iframe
              title="Kuldeep Pal Resume"
              src={resumeUrl}
              className="mt-6 hidden h-[calc(100vh-14rem)] min-h-[560px] w-full rounded-lg border-0 bg-white sm:block"
            />
          </section>
        </div>
      </div>
    </Layout>
  );
};

export default Resume;
