---
title: "Building an AI Feature For Normal People"
date: 2026-08-30
---

Everybody has been drinking the AI Kool-Aid recently. In truth, so have I. It has completely revolutionised the kind of work I do and how I do it. I’m enthusiastic about how it can similarly revolutionise the work of non-nerd people in regular jobs, but AI is a complicated technology that is very tricky to neatly package up for regular people to use.

Big companies like OpenAI and Microsoft have shipped AI to consumers as a chatbot interface, in a move that feels less like a packaged feature and more like “here’s AI, you figure out how to use it”. I think we’ve seen some success with this, and it worked very well for programmers with GitHub Copilot, but I strongly believe the next big leap for AI will be when it jumps from being text-based to being GUI-based — much like how computers boomed once we gave them a GUI.

> [**This article is available as a video**](https://youtu.be/Nlvxlp4i3X4?si=fcoPnRH3JGKFZp6q)**!** I gave it as a talk to a local developer group recently, so feel free to watch the play-back if that’s your thing. The video also includes a Q&A session where I cover details and nuances this article and my talk don’t quite get to.

## Making the Leap

I work for Steadfast Technologies on a service called Insurebot, which is a one-stop-shop for insurance brokers to collect, display and compare quotes for insurance policies. Each form for every product we support (home, contents, motor, etc.) covers every question that every insurer may ask. As a result, our form is much larger than any one insurer’s form, and a big point of friction we have identified (and often a big piece of feedback we receive from new brokers) is that filling out our forms can be a tedious and time-consuming process. Less tedious than going to manually fill out several forms on old and nasty websites, but still tedious nonetheless.

A few months ago, I was experimenting with Claude’s then-new Chrome extension that gives Claude the capability to agentically interact with any browser tabs. I had the idea to task it with taking my existing car insurance policy, and filling out one of Insurebot’s client-facing forms. My thinking was, “The information is here, could a machine do the transformation work for me?”

As it turns out, it could, just slowly. Its method was to perform an action, take a screenshot, reason about what it should do, perform another action, screenshot, reason, and so on. It was definitely not the most efficient way to solve the task, but it did inspire a thought: what if we could package this up for brokers to use? What if they could take any existing policy schedule or documentation, and use it to automatically fill out our forms? And could it be quicker than Claude for Chrome?

At risk of ruining the suspense: yes, it is possible. This idea became *Intelligent Autofill*, the flagship feature of our new *Insurebot Intelligence* suite of AI-based tools, and is now generally available to all our users. Brokers simply drop in a policy schedule, select the policy type they want to create, and our system will automatically extract and pre-fill as much of the form as possible with the information it could find. Intelligent Autofill has been a smash hit with our users, removing a big point of friction for new users, and speeding up processes for long-time power users.

Because Intelligent Autofill operates on real financial information, filling in forms to help real people get real insurance, we naturally placed a strong focus on safety and reliability. This involved carefully tuning the information we provide to the AI to get the best results, building a strong test suite, and building a user experience that encouraged double-checking the system’s work without getting in anyone’s way.

## How to Feed the Machine

Having Claude control my browser to fill out the form worked well for a proof-of-concept, but it is impractical for regular people to replicate, and is definitely not something we could package up and release. It also lacks the guardrails to help the AI understand what it’s doing and prevent it from guessing at answers it doesn’t quite know.

The solution is to cut out the middleman, and send the document and the questions to answer directly to the LLM to handle. To assist, we also send a number of custom instructions to the model to help it understand how best to respond.

First, let’s start with the form itself: all of Insurebot’s forms are managed centrally using a system called FormKit, and the content of every field is stored in a JSON data structure. This means that all the context necessary to fill out a form is stored in a format suitable for both humans and machines. Instead of outputting the FormKit form as a GUI form, we can take that data, plus some custom instructions just for LLMs, and provide it to a sufficiently powerful model to get answers.

![Diagram of one FormKit question as JSON, turned into a form question, a document field and the input to the LLM.](../images/autofill-01.png "With one source of truth, we can generate form-like documents for humans, insurers and LLMs.")

As well as the labels displayed to human users, we additionally provide up to three properties on each field to help steer the LLM’s response and reasoning:

1. A “how to use this field” message that explains the format and kind or response every one of these fields are looking for — for example, how to format a date such that FormKit can interpret the answer the LLM provides.
2. A “how to answer this question” message, that explains to the model how to answer *this instance* of the field. We can use this to give the model context that a broker may intuitively have, but a generalised AI may lack.
3. For complex fields that require more than just a string response, we can also provide an example of the response we want the model to provide. This helps it return answers that FormKit can interpret and validate.

Frontier AI models now have large enough context windows that they can handle these massive data structures with little to no context drift. Additionally, many now have the capability to directly parse and read PDFs and docx documents, allowing us to pipe the original document directly into the LLM and have it handle everything for us.

> **On Reading Documents With LLMs**
>
> It’s worth taking a moment to discuss why we didn’t use a “traditional” text extraction or document parsing method, like AWS’ Textract product, or a process to extract the text content of the document.
>
> In our experimentation, we found that Textract was both more expensive and less reliable than Claude Sonnet 4.6 at parsing the same documents. Similar online discussions land on the fact that Textract was designed for, and works best with, narrow scenarios like reading content from a driver’s licence or other fixed-structure document. Given that this feature allows the upload of any insurance schedule from any insurance provider, tools like Textract are unsuitable.
>
> Additionally, models like Claude Sonnet and Opus have spatial understanding capabilities that we found strongly benefit the translation process: insurance schedules often have very spatially dense tables that a traditional OCR systems trip over, but LLMs can de-tangle thanks to their reasoning capabilities.
>
> Using LLMs is not a silver bullet, however: they can be too smart for their own good and make leaps of judgement in attempting to answer questions without all the information they may need. Read on to see how we solve this.

## What We Get Back

We get the LLM to answer in a very specific way: a large JSON list of objects, with each object having three properties: the ID of the field it’s answering, the answer the LLM has provided, and a “confidence” rating, which is a number from 0 to 100.

![JSON returned by the model: each object has an answer, an input ID and a confidence rating of 95 or 99.](../images/autofill-02.png)

Confidence can be thought of as the model’s self-assessment of the answer it has provided. Although we specifically instruct the model not to guess any of the answers it provides, sometimes it will still make guesses or leap to answers that may not be immediately apparent. Without the confidence rating, this would be treated as any other answer. With the confidence rating, the model will generally mark it as a low-confidence answer, and we can programmatically find and/or filter it.

This isn’t a post-processing piece — the LLM provides this directly as part of every response. We found that Claude Sonnet 4.6 had a tendency to answer some questions with educated guesses (that were often wrong), but rank them consistently with a confidence of 60. So, in our evaluation and in the final product, we remove every answer Claude provides at or below 60. This behaviour changes slightly between models, and the system can be tuned as such.

Confidence is also useful during training and development. If the model is confident but wrong, there might be some additional steering necessary, or perhaps the model is simply not up to the task. Conversely, if the model is answering things consistently correctly, but has low confidence in its answers, it might be worth investigating why: is the model just guessing but happens to get it right every time? If so, is our test data diverse enough? Should we tighten up prompts to improve its confidence?

### Canned Reasoning

Another field you can ask the model to respond with here is a reasoning string. This serves two purposes:

1. It provides the model an opportunity to reason out or explain its response, which can simulate thinking in the same way that agentic AI environments do.
2. It can be shown to developers (or users directly, where suitable) to help debug issues when the model goes wrong. We have internal tooling that does this at Insurebot: if an answer an LLM provides is low-confidence, we flag it and display the answer and reasoning to a developer to double-check before continuing.

If you choose to use this, I would recommend forcing the model to provide reasoning *before* its answer — I have seen many models say “wait, actually…” while they reason, changing their answers on the fly!

We decided not to include reasoning blocks for Intelligent Autofill, because the token cost would be high and performance was already well within comfortable bounds.

## Training & Evaluating

Intelligent Autofill benefits greatly from atomicity in its structure: every question and answer has definitive correct and incorrect answers, which allows us to use a quantitative, unit test-like approach to grading the model’s performance.

We put together a large collection of test case PDFs and expected answers, and built an automated test harness that we can run when we need to, against any model of our choosing. The test harness fires off all these cases in parallel, waits for the LLM to respond, and then grades the answers it provides.

In every test case, we have a list of questions that we expect the model to be able to answer given the data in the PDF, and likewise there is a list of fields we expect the model *won’t* be able to answer because that data is not in the form.

We grade the model’s responses using three criteria:

1. **“How many questions did the model get right?”** Which can be determined by the model either by answering a question correctly, or *not* answering a question when it shouldn’t (i.e. the test data did not include that answer either).
2. **“How many questions did the model get wrong?”** Which is when the model answers something incorrectly against the test data, or it answers a question that the test data does not include — in this case we consider this to be “guessing”, which we want to avoid.
3. **“How many questions did the model not answer?”** Which is the number of questions that the test data expects the model could answer, but the model did not either because it chose not to, or its answer was filtered out by our confidence threshold.

First and foremost, we are optimising for the lowest number of incorrect answers: we would much rather a question is unanswered instead of being wrong. Ultimately this is real humans’ prospective insurance information we’re talking about — getting something wrong could have massive ramifications, but not answering something pushes that work back on a broker, who we can assume will know how to handle it.

If we optimised for correctness above all else, we could encourage the model to take a guess at everything, even if it’s unsure, because it would probably get some stuff right. Optimising for low incorrectness solves for this by giving the model an acceptable response in just not answering at all.

> **A Note On Getting It Wrong**
>
> A common argument I hear in support of being OK with getting some stuff wrong is, “everyone should be double-checking the AI’s work anyways”. While I agree — and this is something we strongly encouraged in how we designed this feature — it’s worth considering that humans are bad at double-checking stuff.
>
> It’s easy to skim over something that is already finished, but it requires concerted effort to look deeply at answers someone (or something) else provides. Humans are trusting creatures: at some level, we need to trust that the other person (or AI) doing the work at least puts in *some* effort to getting it right. Of course, AI (like humans) is going to get stuff wrong, but we can take steps like these to minimise the likelihood and fallout of those mistakes.

## The Results

Our initial testing ran against four AI models: Claude Sonnet 4.6, Claude Haiku 4.5, and the Amazon Nova Pro and Lite models. While of course there are other models out there, these four can be run on AWS using datacenters here in Australia, and can directly read uploaded documents without prior transformation.

All tests here were ran with a confidence threshold of 60 — that is, any answer provided with an accompanying confidence equal to or less than 60 is discarded *before* we assess the answer, effectively returning as not answered.

![Results table. Claude Sonnet 4.6: 86.9% correct, 9.8% unanswered, 3.3% incorrect, 18.7s average. Claude Haiku 4.5: 69.1%, 15.6%, 15.4%, 15.5s. Amazon Nova Pro: 27.0%, 32.6%, 40.3%, 14.9s. Amazon Nova Lite: 18.8%, 25.9%, 55.2%, 13.8s.](../images/autofill-03.png)

Claude Sonnet 4.6 scores head and shoulders above the other models in this comparison, scoring a total reliability of 96.7%. The other models can get slightly quicker at processing, but quality and reliability drop off very steeply. 96% sits nicely within our comfortable range for output, and we have found that most of the things the model does get wrong are caught by the form’s validators, thus reducing human-visible mistakes to nearly zero.

It should be noted that the system was developed using Claude Sonnet 4.6, so many of its instructions and system prompts are tailored to that model and the way it “thinks”. Performance could be improved for other models by spending more time fine-tuning the prompts and instructions to suit them.

## A Note On Design

Aside from the AI itself, a key piece to this feature has been how we designed the experience that brokers interact with.

![Two autofilled vehicle questions in a form, each marked with an orange and pink bar on its right edge.](../images/autofill-04.png)

A key tenet of the flow is to strongly encourage brokers to check the work of the LLM, and we do this by displaying a “flair” next to each field that has been filled by it with an orange and pink gradient inspired by Apple Intelligence. While we don’t strictly require that each field is approved by the broker before the form can be submitted, displaying these flairs makes it easy to track down and double-check answers provided.

![Two Intelligent Autofill windows: one loading, with a robot holding a clipboard, and one listing the extracted answers to review.](../images/autofill-05.png)

We also spent some time tuning how Insurebot advertises AI features. Going into this project, I had the opinion that we wanted to minimise the “AI-ness” of the feature because of how saturated every product has become with this stuff. My theory was that users don’t care what technology we choose to use under the hood, they just care whether or not it works.

What we realised is that there is safety value to advertising work done by an LLM, specifically to call out that its work should be double-checked. Legal jargon around where it’s working might satisfy a lawyer, but it does little to remind users how to interact with this tech, and that is ultimately the important part. We use the pink-and-orange gradient we developed for Intelligent Autofill to advertise all “Insurebot Intelligence” (a.k.a AI) features at work across our application.

I found there is a balance: too much and you risk inundating and isolating users who don’t care for the novelty of the technology, but too little and you risk missing the necessary opportunities to build a pattern in your users’ minds. Where that line sits for you and your organisation is for you to decide.

## Wrapping Things Up

Intelligent Autofill has proven to us and our brokers that there is real value in building features that leverage AI, that aren’t just a chatbot. It has also demonstrated that the process of building and testing AI-based features is long and requires careful planning to ensure safety and reliability.

Testing is as necessary with AI as it is with all other software development, if not more so, because these systems can be biased and unpredictable. Atomic, testable tasks are great things to experiment with, because we can use patterns developed for software development to assess them.

My personal opinion is that features like our Intelligent Autofill will be the next big jump for generative AI: features that package the technology up and make it digestible to regular people. I see current AI chatbot interfaces akin to pre-GUI computer interfaces — they were very valuable to a small group of people, but the real boom came when we figured out how to package that in an intuitive interface. We’ve already seen how incredible this technology can be for us in tech, so I’m excited to play a very small part in bringing it to everyone else.
