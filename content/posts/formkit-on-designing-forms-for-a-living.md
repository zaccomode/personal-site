---
title: "FormKit: On Designing Forms for a Living"
date: 2026-05-10
---

At [Insurebot](https://www.insurebot.com.au/home), our users spend most of their time with us filling out forms.

Our users are insurance brokers who, before Insurebot, spent a lot of their time travelling to insurers’ websites and entering clients’ risk data into old, outdated forms so that they could find the best coverage for their clients. Now, with Insurebot, they spend less time filling out forms, because Insurebot automates this process — brokers simply fill out one form with all the information needed to get a quote, and Insurebot handles the tedious process of retrieving quotes.

But, because Insurebot is a single form to replace all other forms, users of the app spend most of their time with us filling out forms.

About eighteen months ago, I was tasked with rebuilding and uplifting all the forms across Insurebot — a system that became known internally as *FormKit*. There are a number of technical reasons, challenges and achievements we had while developing FormKit that will make for another blog post, but I was quite interested in this project because it gave me the opportunity to re-think the way we design our forms.

Prior to my arrival, all our forms were assembled by the other developers at Insurebot. While they were competently assembled and functional, I always felt as if we could do better. In fact, I felt that most form builders and systems never got forms quite right, so I wanted to see if I could come up with something better.

## Forms & Order

Something I had always felt was “off” about forms was that they did not make use of the width of users’ displays. Both our forms and generic form builders often stack forms such that questions are above answers.

![A Google Form with each question stacked above its answer.](../images/formkit-01.png "Google Forms, with stacked questions and answers. So much whitespace to the sides!")

There are a few reasons this makes sense:

1. **It’s good for mobile.** Phones are famously not-wide devices, and a lot of people use them, so it makes sense to optimise for them.
2. **It’s readable.** It’s easy to parse the form, and it’s immediately apparent which questions correspond to which answers.

But I believed these reasons were not relevant to Insurebot’s users: Insurebot is an application designed for desktop devices, and stacking questions and answers vertically is not the only way to make forms parseable. Because we’re designing for desktop first, we can assume most users will have a display wider than it is tall — that means that we want to use the width, and actually fit more in for the height.

![The Desktop & Dock page of macOS System Settings, with labels on the left and controls on the right.](../images/formkit-02.png)

Pretty quickly I landed on inspiration from settings menus. Many applications, including the macOS System Settings, format their forms such that questions are to the left of the answers, and I began to ask “why can’t a form be like this to?”

As it turns out, they can be.

![The Building section of an Insurebot form, with questions on the left and answers on the right.](../images/formkit-03.png)

The majority of questions in Insurebot’s new forms are formatted left-to-right. This makes better use of the width of the screen, and allows us to fit far more questions in the height available.

Fields in the form are logically separated into groups, and within those groups visually separated by horizontal lines, maintaining parse-ability.

Additionally, by putting all answers down the right-hand-side of the page, sufficiently familiar brokers can scan just the answers to fill out the form. I call this *scanability*, and it became a key tenet in the design of Insurebot’s forms that we’ll touch on a few more times.

## Exceptions To The Rule

Now that we have defined this horizontal question-and-answer formatting as a rule, let’s break it. In a few instances throughout every form, we will purposefully break this rule.

Here’s an example: the contents coverage section of our home and contents form:

![The Contents Coverage section: a sum insured field, a full-width information alert, a question about specified valuables with two large buttons, and a running total.](../images/formkit-04.png)

The topmost question is for general contents, and is a simple field to understand so is left-to-right.

Immediately underneath it we plant a large, full-width information alert, which appears conditionally because of a decision a user has made earlier in the form. It exists to inform them a question they may expect to see here is not, because of that decision.

Underneath that, we ask the broker whether they would like to include specified valuables in this policy. I have dubbed these types of fields “important questions” — they can drastically change the kind of coverage their client will receive, and should be paid attention to.\
In this case, we specifically *do not want* a broker to quickly scan over this field — we want them to stop and properly digest the question and its description before continuing.

Finally, we sometimes present this non-input field that is used to sum the total coverage their client is receiving. This field is designed to model a shopping cart total UI, and was built to allow brokers to quickly double-check that the coverage they are expecting to provide their clients is accurately received by Insurebot. This field is right-aligned such that it matches the standard flow of the form.

## Biiiig Buttons

In many cases throughout the forms, Insurebot will make use of larger-than-usual buttons to grab the user’s attention:

![Three questions with progressively smaller inputs: large illustrated cover type buttons, medium cover level buttons and a small list of options.](../images/formkit-05.png "A unique section of our home & contents form, featuring three distinct button sizes.")

On a data level, all three of these inputs serve the same purpose: they return a value from an enumerable. From a user interaction standpoint, they serve three very different purposes.

Massive buttons act as fantastic “landmark points” — eye-catching points while quickly scrolling — throughout the form, but also illustrate the importance of a decision by physically changing the button’s size. The cover type selector pictured above is *the most important question* in our home and contents form — it determines what type of cover the client will receive, and changes several questions that are further down in the form. As such, it has the biggest buttons we have available, complete with short descriptions to help novice brokers understand the ramifications of their actions.

The cover level question underneath it is another important question in our forms, and is also a rather technical one for novice brokers to understand. As such, it is designated our second-largest input and given a lengthy description to accompany it.

The bottom question is still rather technical, but in this case is generally quite unimportant. Thus, it is designated a regularly-sized (but still scannable) input, is ordered left-to-right, and defaults to the top option, which is generally the correct option to choose.

## Multi-Option Inputs

This is a *multi-option-single-choice* input (catchy, I know). Of all the things I built as part of this project, it is one of my favourite:

![A question about door security with four options stacked in a list, Deadbolts selected.](../images/formkit-06.png)

Let me explain I find it special.

From a data collection perspective, this is the same as a select/dropdown input — in fact, before our redesign many of these fields *were* a select input. We realised, however, that select inputs are not very scanable — it’s hard to know what the options available are, and they require the user to first click to open the dropdown, then parse the answers, then click to select their option.

Multi-option inputs are functionally identical, but display all of their options vertically and logically. I hesitate to call it an “innovation” as such, but I don’t think I have seen anything quite like them around.

Another fantastic property of this field is that it can be used for boolean (yes/no) answers as well, and actually ready much better when scanning the form:

![A Claims History section where the flood question is answered with Not affected by flood or Affected by flood.](../images/formkit-07.png)

The answers to the flooding question here could very easily be “yes” and “no”, but instead, we found that fitting succinct statements into the vertically-stacked options allows a reader with the general context of the form to quickly find the meaning of the answer, often without even reading the question.

This has been so effective that the internal policy is now to almost never use “yes/no” questions when creating fields. We’ve even had brokers wish that their third-party client-facing forms had a similar field because it was such a nice solution.

## Breaking Scanability

Hopefully now you have an appreciation of scanability — the core tenet of FormKit forms that allows them to be quickly traversed by experienced users. Now let me explain this situation, that breaks just about every rule I have set out thus far:

![Vehicle eligibility questions with side-by-side Yes and No buttons whose order changes between questions.](../images/formkit-08.png)

These are our “eligibility” questions — the first questions we display in our Australian forms. They determine whether the form a broker is about to complete can be processed through Insurebot. They also break just about every rule I have set out thus far:

1. They are stacked vertically, despite having the screen width to be horizontal
2. They use “yes/no” labels on the answers, despite clearly having enough room for better labels
3. The answers change order every question!

With no further context, these transgressions look pretty damning. But consider this: these questions are *specifically designed to not be scanable.* They’re *meant* to be annoying like this. Let’s answer each of these crimes:

1. **They are stacked vertically, despite having the screen width to be horizontal**\
   This is twofold: one, the question is long and benefits from using all that width. Two, we very much want the user to read the entire question before answering. Stacking the answer next to the question encourages users to skip to the answer after reading the first line, which we want to avoid here.
2. **They use “yes/no” labels on the answers, despite clearly having enough room for better labels**\
   By making “correct” the answer ambiguous, we force the user to fully comprehend the question before proceeding. Also, it would be hard to distill the answer to an entire one of these questions into four words.
3. **The answers change order every question!**\
   This is again done to force the user to fully comprehend the question (at least the first time), but it then also acts as a shortcut in the future because the “correct” answers are always on the left.

## Client-Facing Forms

In addition to our forms being used by brokers, part of the use for FormKit was to rebuild our client-facing forms system as well. This was a system that had been built several years prior, but was largely unused by our broker customers because it was a technical-looking form and was difficult for us to maintain.

## Where *Not* To Use Horizontal

While I have harped on quite a bit about scanability and the benefits of left-to-right question ordering, client-facing forms are a good place to point out the limitations in that design philosophy.

![The Building section of a client-facing form, with each question above its answer.](../images/formkit-09.png)

When we built out our new client-facing forms, we designed FormKit such that it automatically reverts to the “traditional” layout of top-to-bottom button ordering. This is for a few reasons:

1. **Top-to-bottom ordering is more “normal” — it’s the layout everyone else uses.**\
   This is especially important for the client-facing system because many people interacting with it may only see it once in their lives — we shouldn’t be asking them to learn a unique way of reading forms for one experience.
2. **It’s easier to parse which answers belong to which questions.**\
   Laypeople expect that questions are above answers in most forms, so the system is designed to respond to that expectation. It also allows us to play a bit more with the design and remove the visual separator between fields (like above) for while-labelled forms.
3. **It works better on mobile.**\
   Most users interacting with our client-facing forms are doing so from a tablet or phone, and FormKit is designed to revert to this mode for mobile devices anyways.

We also haven’t moved to left-to-right fields universally throughout Insurebot’s interface, either. In most other form-based interfaces, we still use top-to-bottom interfaces because they are better in horizontally-constrained environments and are generally easier to read for smaller forms.

![A Send to a Client window with stacked fields on the left and a preview of the email on the right.](../images/formkit-10.png "A separate, but still form-based, interface in Insurebot. Here we still use vertically-stacked fields for readability, and add a preview in the available horizontal space.")

## Mighty Morphin’ Buttons

Another nifty feature we built for client-facing forms was the capability to switch out some fields to help them display better to insurance novices.

In this example, both building type fields are the same under-the-hood: they return the same data, they appear at the same point in the form, and they serve the same purpose:

![A building type question answered with a dropdown menu.](../images/formkit-11.png "The building type field, as it appears for our brokers.")

![The building type question as a grid of buttons, each with a short description.](../images/formkit-12.png "The same building type selector, as brokers’ clients see it.")

But in this case, we found that some novice users may want additional clarification about what exactly each of those options means. For brokers, the answer is typically pretty trivial and a field of this size would be a nuisance, but for laypeople, the answer may not be so apparent.\
This feature is used occasionally throughout our client-facing forms, and is heavily inspired by how direct-to-market insurers handle similar questions in their public forms.

We do similar things in some other areas we feel may need clarification, like the sum insured sections in most forms:

![A one-line sum insured question with a dollar amount field beside it.](../images/formkit-13.png "The sum insured field, as it appears in our broker-facing forms.")

![The sum insured question with three paragraphs of explanation above the dollar amount field.](../images/formkit-14.png "The same field, as it appears for clients.")

For brokers, the amount to enter here is generally well-trained, but users may not be immediately privy to the nuance required here.

## Wrapping Up

Something I set out to do whenever I work on “corporate” design — like Insurebot, which I do for work — is to always think of power users. I have heard my mother, a business owner and bookkeeper, complain extensively about accounting software changing their interface to make something simpler for novice users, but in doing so make the lives of power users more annoying by introducing another click, another bit of scrolling to do, or another step to do the same thing. I have always believed that a sufficiently good designer should be able to (and has an obligation to) cater to both types of users.

FormKit and its core tenet of scanability is an answer to that, I think. I hope and I believe that I have not only made a form better than the previous one, but also a form system that is purpose-built for insurance professionals and novices alike, without leaving one group feeling left out.
