import News from "../News/News";
import Simulators from "../Simulators/Simulators";
import ArticleHome from "./ArticleHome/ArticleHome";
import Header from "./Header/Header";
import IntroductionSection from "../IntroductionSection/IntroductionSection";
import PostPreviewCardHorizontal from "../PostPreviewCardHorizontal/PostPreviewCardHorizontal";
import CategoriesHome from "../CategoriesHome/CategoriesHome";
import AdInfeed from "../CommonComponents/Adsense/AdInfeed";
import { client } from "@/lib/sanity";
import { blogsPreviewQuery } from "@/lib/queries";

export default async function Home() {
  const data = await client.fetch(
    blogsPreviewQuery,
    {},
    { next: { tags: ["all-blogs", "global-data"] } },
  );

  const blogs = data || [];

  // Selección determinista para evitar variaciones entre SSR/ISR y no repetir
  // el artículo principal (blogs[0]) ni los primeros de News (blogs[1..6]).
  const featuredBlog =
    blogs.length > 7
      ? blogs[7]
      : blogs.length > 1
        ? blogs[blogs.length - 1]
        : (blogs[0] ?? null);

  return (
    <>
      <Header />
      <div className="container">
        <IntroductionSection />
        <PostPreviewCardHorizontal blog={blogs[0]} />

        <News data={blogs.slice(1)} />

        <div className="w-full shadow-2xl rounded-xl p-6 bg-tertiary-foreground my-6">
          <Simulators />
        </div>

        <div className="mt-3 w-full">
          <AdInfeed dataAdFormat={"fluid"} dataAdSlot={"9771876407"} />
        </div>

        <div className="flex flex-col lg:flex-row py-10 gap-10">
          <div className="flex-[5]">
            {featuredBlog && <ArticleHome blog={featuredBlog} />}
          </div>
          <div className="flex-[2] w-full h-auto bg-secondary-background rounded-lg p-6">
            <CategoriesHome />
          </div>
        </div>
      </div>
    </>
  );
}
