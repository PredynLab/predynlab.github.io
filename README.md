# Predictive Dynamics Lab · Sejong University

This English website uses GitHub Pages and Jekyll. The home page displays the first two publications and news items from the same lists as the full pages. The interactive double pendulum runs entirely in the browser.

## Updating the website on GitHub

Open a file below, choose the pencil icon, edit the text and select **Commit changes**. If you use a review branch, merge it into your publishing branch when ready. Check the build in **Actions**.

| Content | Editable file |
| --- | --- |
| Lab introduction, email, location and GitHub link | [lab.yml](_data/lab.yml) |
| Research areas and illustrations | [research.yml](_data/research.yml) |
| Members and research interests | [people.yml](_data/people.yml) |
| Publications, PDFs, code and datasets | [publications.yml](_data/publications.yml) |
| Courses and links to materials | [teaching.yml](_data/teaching.yml) |
| News | [news.yml](_data/news.yml) |
| Research inquiries | [join.yml](_data/join.yml) |
| Menu order | [navigation.yml](_data/navigation.yml) |

To add an entry, copy an entire block from the line starting with a dash through its last indented line. Keep the quotation marks and two-space indentation. Put the newest entries first. Use the DOI without its website prefix. For other external links use full HTTPS addresses. Leave an optional field as `""` to hide its link. Publish only approved information. Keep internal schedules, grades and unpublished research files separate.

## First deployment

1. In the PredynLab organization, use the repository named `predynlab.github.io`.
2. Extract the ZIP and upload its contents together. The top level should include `index.html`, `_config.yml`, the other HTML pages and the `_data`, `_layouts`, `_includes` and `assets` folders.
3. Once ready for public access, choose **Settings → Pages → Deploy from a branch**, then **main** and **/ (root)**. Leave the custom domain field empty. Keep Jekyll enabled.
4. Check the published address shown under **Settings → Pages** after the build completes.

The source HTML uses Liquid templates and requires a Jekyll build. The [shared layout](_layouts/default.html) controls the header and footer. Styles are in [style.css](assets/style.css). The logo and DM Sans fonts are local. See the [font license](assets/OFL.txt).

[GitHub Pages documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Jekyll data files](https://jekyllrb.com/docs/datafiles/)
