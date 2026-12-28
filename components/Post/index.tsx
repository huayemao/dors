import { getPost, getRecentPosts, getRelatedPosts, } from "@/lib/server/posts";
import { cn, getDateString } from "@/lib/utils";
import huayemao from "@/public/img/huayemao.svg";
import { BackButton } from "./BackButton";
import { ClientOnly } from "../ClientOnly";
import PostHead from "../PostHead";
import Aside from "./SideTabs";
import RelatedContent from "./RelatedContent";
import parseMDX from "@/lib/mdx/parseMDX";
import Prose from "../Base/Prose";
import { ActionButton } from "./ActionButton";
import Link from "next/link";
import { getBooksByPostId } from "@/lib/server/service/book";
import TOC from "./toc";
import { BookTile } from "../Tiles/BookTile";
import { PostLangSync } from "./PostLangSync";
import { getPostLang, getPostStrings } from "@/lib/isomorphic/postLocale";

type Props = {
  data: Awaited<ReturnType<typeof getPost>>;
  relatedPosts: Awaited<ReturnType<typeof getRelatedPosts>>;
  books?: Awaited<ReturnType<typeof getBooksByPostId>>;
};

export default async function Post({ data: post, relatedPosts: posts, books }: Props) {
  if (!post) {
    return null;
  }

  const { content, toc } = await parseMDX(post);

  /* @ts-ignore */
  const url = post.cover_image?.src?.large || '/img/covers/cover-1.svg';
  /* @ts-ignore */
  const blurDataURL = post.cover_image?.dataURLs?.blur;

  const excerpt = post.excerpt;
  const lang = getPostLang(post.meta);
  const strings = getPostStrings(lang);

  return (
    <div lang={lang}>
      <PostLangSync lang={lang} />
      <PostHead
        post={{ ...post, excerpt }}
        avatar={{ alt: strings.authorName, src: huayemao }}
        url={url}
        blurDataURL={blurDataURL}
      />
      <section className="w-full py-12 px-4 bg-white dark:bg-muted-900">
        <div
          className={cn("w-full max-w-6xl mx-auto")}
        >
          <div className="w-full flex flex-col lg:flex-row gap-y-8">
            <div
              className={cn(
                "w-full md:w-2/3 lg:w-3/4   md:mx-auto md:print:w-full",

              )}
            >
              <div className="w-full md:px-10 text-xl text-muted-800 leading-normal">
                <div className="flex justify-between w-full mb-5 print:hidden">
                  <BackButton>{strings.back}</BackButton>
                  <ActionButton post={post} posts={posts} toc={toc}/>
                </div>

                {/* 渲染 book 信息 */}
                {books && books.length > 0 && (
                  <div className="mb-8 p-5 bg-gradient-to-br from-muted-50 to-muted-100 dark:from-muted-800 dark:to-muted-900 rounded-xl border border-muted-200 dark:border-muted-700 shadow-sm">
                    <div className="flex items-center gap-2.5 text-muted-600 dark:text-muted-400 mb-4">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M14.707 2.293a1 1 0 010 1.414l-10 10a1 1 0 01-1.414 0l-2-2a1 1 0 011.414-1.414L4 10.586l8.293-8.293a1 1 0 011.414 0z" fillRule="evenodd" clipRule="evenodd"></path>
                      </svg>
                      <span className="text-sm font-medium">{strings.inBooks}</span>
                    </div>
                    <div className="space-y-3">
                      {books.map((book) => (
                        <BookTile 
                          id={book.id} 
                          posts={[]} 
                          title={book.title} 
                          coverImage={book.cover_image} 
                          key={book.id}  
                          tags={book.tags} 
                          type="mini" 
                          excerpt={book.excerpt}
                          rounded
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* 渲染知识库目录 */}
                {post.type === "book" && post.posts && post.posts.length > 0 && (
                  <div className="mb-10 p-5 md:p-6 bg-white dark:bg-muted-800 rounded-2xl border border-muted-200 dark:border-muted-700">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-heading text-lg font-medium text-muted-800 dark:text-white leading-6">
                        {strings.bookToc}
                      </h3>
                      <span className="text-xs text-muted-400">
                        {strings.totalPosts(post.posts.length)}
                      </span>
                    </div>
                    <ul className="w-full space-y-2.5">
                      {post.posts.map((item: any) => (
                        <li key={item.id}>
                          <Link
                            href={"/posts/" + item.id}
                            className="group flex items-center justify-between gap-2"
                          >
                            <span className="text-sm text-muted-600 dark:text-muted-400 group-hover:text-primary-600 dark:group-hover:text-primary-400 truncate flex-1 transition-colors">
                              {item.title}
                            </span>
                            <span className="text-xs text-muted-400 whitespace-nowrap">
                              {item.updated_at ? getDateString(item.updated_at) : ""}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <Prose className="font-LXGW_WenKai" content={content} />
                {/* 移动端相关内容 */}
                <div className="md:hidden mt-10">
                  <RelatedContent posts={posts} title={strings.relatedContent} />
                </div>
              </div>
            </div>
            <div className="w-full md:w-1/3 lg:w-1/4   ptablet:mx-auto print:hidden">
              <Aside post={post} posts={posts} toc={toc}></Aside>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
