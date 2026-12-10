import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { PageMeta } from "@/components/PageMeta";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    if (import.meta.env.DEV) {
      console.error("404 Error: User attempted to access non-existent route:", location.pathname);
    }
  }, [location.pathname]);

  return (
    <Layout closingCta={false}>
      <PageMeta title="Page Not Found" noindex />
      <div className="flex min-h-[60vh] items-center justify-center px-4 text-center">
        <div>
          <p className="font-hand text-3xl leading-none text-primary sm:text-4xl">
            this one&rsquo;s not on the map &mdash;
          </p>
          <h1 className="mt-3 text-4xl font-medium sm:text-5xl">
            Page not found <span className="tnum text-muted-foreground">(404)</span>
          </h1>
          <p className="mx-auto mt-4 max-w-[46ch] text-muted-foreground">
            The page you&rsquo;re looking for was moved, renamed, or never existed.
          </p>
          <Button asChild className="mt-8">
            <Link to="/">Back to Home</Link>
          </Button>
        </div>
      </div>
    </Layout>
  );
};

export default NotFound;
