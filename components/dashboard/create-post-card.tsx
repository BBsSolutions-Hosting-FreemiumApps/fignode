"use client"

import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"

export function CreatePostCard() {
  return (
    <section className="rounded-xl border border-border bg-card">
      <form
        className="flex flex-col gap-6 p-5 sm:p-8"
        onSubmit={(event) => event.preventDefault()}
      >
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl font-bold text-foreground">
            Create New Post
          </h1>
          <p className="text-sm text-muted-foreground">
            Write your blog post and upload a cover photo.
          </p>
        </div>

        <Separator />

        <FieldGroup className="gap-6">
          <Field>
            <FieldLabel htmlFor="post-title">Post Title</FieldLabel>
            <Input
              id="post-title"
              placeholder="Give your post a title"
              className="h-11 rounded-[10px]"
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="article-content">Article Content</FieldLabel>
            <Textarea
              id="article-content"
              placeholder="Share your story here..."
              className="min-h-[260px] resize-y rounded-[10px]"
            />
          </Field>

          <Field>
            <FieldLabel>Cover Image</FieldLabel>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_200px]">
              <label
                htmlFor="cover-image"
                className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[10px] border border-dashed border-border bg-background py-10 text-center transition-colors hover:bg-muted/50"
              >
                <Image
                  src="/figma/cloud-upload.svg"
                  alt=""
                  width={24}
                  height={24}
                  aria-hidden="true"
                  className="text-muted-foreground"
                />
                <span className="text-sm font-medium text-foreground">
                  Click to upload or drag and drop
                </span>
                <span className="text-xs text-muted-foreground">
                  PNG or JPG, up to 10 MB
                </span>
                <input id="cover-image" type="file" accept="image/png, image/jpeg" className="sr-only" />
              </label>

              <div className="flex aspect-video flex-col items-center justify-center gap-2 rounded-[10px] border border-border bg-muted sm:aspect-auto">
                <Image
                  src="/figma/image.svg"
                  alt=""
                  width={24}
                  height={24}
                  aria-hidden="true"
                  className="text-muted-foreground"
                />
                <span className="text-xs text-muted-foreground">
                  16:9 preview
                </span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Recommended size: 1600 × 900 px.
            </p>
          </Field>
        </FieldGroup>

        <Separator />

        <div className="flex justify-end">
          <Button type="submit" className="h-11 rounded-[10px] px-5">
            Publish Post
          </Button>
        </div>
      </form>
    </section>
  )
}
