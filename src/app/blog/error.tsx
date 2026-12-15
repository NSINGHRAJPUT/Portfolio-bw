"use client";

export default function BlogError() {
  return (
    <section className="container-safe py-24">
      <p className="mb-6 text-sm uppercase tracking-widest">Blog</p>
      <h1 className="max-w-3xl text-5xl font-semibold">
        This page is temporarily unavailable.
      </h1>
      <p className="my-8 max-w-xl text-lg text-white/75">
        I write about React, mobile development and cloud infrastructure.
        While the blog is offline, you can explore my projects or browse
        developer resources.
      </p>
      <div className="flex flex-wrap items-center gap-6">
        <button className="talk cursor-pointer" onClick={() => window.location.reload()}>
          Try again
        </button>
        <a href="/projects">View projects ↗</a>
        <a href="/resources">Browse resources ↗</a>
      </div>
    </section>
  );
}
