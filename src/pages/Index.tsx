import { Layout } from "@/components/layout/Layout";
import { PageMeta } from "@/components/PageMeta";
import { Hero } from "@/components/Hero";
import { Stats } from "@/components/Stats";
import { Contact } from "@/components/Contact";

const Index = () => {
  return (
    <Layout flushTop>
      <PageMeta
        title="Senior Software Engineer — Backend, AI & Data"
        description="Kuldeep Pal — Senior Software Engineer (Backend, AI & Data) at Walmart Global Tech, Bengaluru. FastAPI, Spring Boot, Pydantic AI, Kafka. Open to senior roles."
        path="/"
      />
      <Hero />
      <Stats />
      <Contact />
    </Layout>
  );
};

export default Index;
