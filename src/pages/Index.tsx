import { Layout } from "@/components/layout/Layout";
import { PageMeta } from "@/components/PageMeta";
import { Hero } from "@/components/Hero";
import { Stats } from "@/components/Stats";
import { Contact } from "@/components/Contact";

const Index = () => {
  return (
    <Layout flushTop>
      <PageMeta
        title="Kuldeep Pal | Senior Software Engineer"
        description="Senior Software Engineer at Walmart Global Tech building backend systems, AI systems, and data platforms & infrastructure in production: FastAPI, Spring Boot, Pydantic AI, Kafka."
        path="/"
      />
      <Hero />
      <Stats />
      <Contact />
    </Layout>
  );
};

export default Index;
