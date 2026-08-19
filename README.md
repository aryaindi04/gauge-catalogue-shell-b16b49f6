# Gauge16 Website 

We are building the Gauge16 Hotelwares LLP website. Treat the following as the source of truth for this project: this is a real functional B2B product-catalogue and lead-generation application, not a visual mockup. V1 includes Home, Products, Product Detail, Request a Quote, About, Testimonials, Contact, Privacy Policy, friendly 404, product search, category browsing, product-specific and general enquiries, a single simple protected admin, database-driven products/categories/testimonials/enquiries, website settings, email notification, WhatsApp, responsive mobile behavior, basic SEO/security/accessibility/performance/error handling. No shopping cart, payments, customer accounts, complex CRM, inventory, advanced filters, analytics, chatbot, drag-and-drop page builder, or complex specification system in V1. Product fields: name, category, short description, optional detailed description, one or more images, optional simple specifications/details text, featured, active/inactive. Categories: name, image, active/inactive. Enquiries: customer name, business name, phone, email, product automatically attached when applicable, optional quantity, optional requirement/message, submission date, status, internal notes; statuses New/Contacted/Quoted/Closed; no file uploads. Testimonials: customer name, optional business name, testimonial, optional rating, active/inactive, featured. Website settings: phone, WhatsApp, email, address, business hours, Instagram, basic homepage copy, selected optional section visibility. Exactly one admin account; no roles. Data-driven and modular; business content must not be hardcoded; adding/editing/deactivating content must not require code changes. Temporary prototype copy/images/contact details are allowed and will later be replaced with verified Gauge16 content. Do not invent factual company claims, awards, client logos, statistics, or real testimonials. Development will be incremental and tested at every stage. FIRST STEP ONLY: create the application foundation and public-site shell. Establish reusable components/design tokens, responsive layout, navigation, and routes/pages for Home, Products, Product Detail, Request a Quote, About, Contact, Privacy Policy, and 404. Create the initial typed/data structures needed for the catalogue, but do not build the admin, authentication, enquiry backend, or other advanced functionality yet. Keep the design professional, clean, B2B-oriented and restrained; prioritize structure and usability over decorative effects. Verify that all public routes render and navigation is responsive. Do not proceed to later backend/admin phases in this step.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/8f7c211d-a58d-46aa-a2c0-0eae4be4d466).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
