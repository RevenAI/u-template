
# **u-template — Node.js + TypeScript + Express + Mongoose Starter Template**

A clean, scalable, and production-ready starter template for building REST APIs using **Node.js**, **TypeScript**, **Express**, **Mongoose**, and **MongoDB**.
It includes sensible defaults for security, environment configuration, database bootstrapping, logging, and project structure.

---

## **✨ Features**

* 🚀 **Express 5** — Fast, modern, async-ready routing
* 🟦 **TypeScript** — Strongly-typed development experience
* 🍃 **Mongoose v9** — MongoDB ODM with schema-based modeling
* 🔐 **Security Middleware** — Helmet + Rate Limiting + Compression + Cookie Parser
* ⚙️ **Environment-based setup** using `dotenv`
* 🧩 **Modular folder structure**
* 📦 Dev tools: `tsx`, `ts-node`, TypeScript declarations
* 📜 Built-in logging using Morgan
* 🏗️ Ready for production build with `npm start`

---

## **📁 Folder Structure** (Note that this folder structured has changed)

```
.
├── src
│   ├── app
│   │   ├── app.ts            # Express app setup  
│   │   ├── routes            # Modular routes
│   │   └── middleware        # Security, error handlers, shutdown logic
│   ├── config
│   │   ├── db                # Mongoose connection logic
│   │   └── settings          # env, config utilities
│   ├── utils                 # Helpers (AppError, etc.)
│   ├── server.ts             # App bootstrapper
│   └── types                 # Global type definitions (optional)
│
├── dist                      # Compiled JS output (build)
├── .env                      # Environment variables
├── package.json
├── tsconfig.json
└── README.md                 # You're reading this 🙂
```

---

## **🛠️ Installation**

```bash
git clone https://github.com/your-repo/u-template.git
cd u-template
npm install
```

---

## **⚙️ Environment Variables**

Create a `.env` file in the root:

```
PORT=4001
MONGODB_URI=mongodb://localhost:27017/u-template
NODE_ENV=development
```

> ❗ Ensure your MongoDB instance is running locally or use a remote Mongo Atlas URI.

---

## **▶️ Running the App**

### **Development mode (auto-reload via tsx)**

```bash
npm run dev
```

### **Production build**

```bash
tsc
npm start
```

---

## **📦 Available NPM Scripts**

| Command       | Description                               |
| ------------- | ----------------------------------------- |
| `npm run dev` | Start dev server with tsx auto-reload     |
| `npm start`   | Starts compiled JS from `/dist`           |
| `tsc`         | Build TypeScript into JavaScript manually |

---

## **🔒 Security Middleware Included**

The template comes pre-configured with:

* **Helmet** — Secure headers
* **Compression** — Response compression
* **Cookie Parser** — Cookie handling
* **Express Rate Limit** — Basic protection against brute force
* **Morgan** — HTTP request logging
* **JSON parsing limits** — Prevent payload abuse

---

## **🗄️ Database Setup (Mongoose v9)**

The default connection (found in `src/config/db/db-manager.ts`) follows best practices:

* Handles connection errors
* Logs environment-aware connection info
* Ready for multi-tenant extension if desired

---

## **📚 Creating Models**

Example model:

```ts
import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true },
});

export const User = mongoose.model<IUser>("User", UserSchema);
```

---

## **🌐 Creating Routes**

Example:

```ts
import { Router } from "express";
const router = Router();

router.get("/hello", (req, res) => {
  res.json({ message: "Hello World!" });
});

export default router;
```

Register routes in `app.ts`:

```ts
import helloRouter from "./routes/hello";
app.use("/api/v1/hello", helloRouter);
```

---

## **🧹 Error Handling**

Template supports a custom `AppError` utility and fallback Express error handler.
You can use:

```ts
throw app_error.bad_request("Invalid data");
```

Or define more types like:

* `app_error.not_found()`
* `app_error.internal_server_error()`
* etc.

---

## **🛑 Graceful Shutdown (SIGINT / SIGTERM)**

Handled automatically:

* Closes server
* Closes MongoDB connections
* Prevents orphaned processes on Render, Vercel, Railway, etc.

---

## **📦 Production Deployment**

Supports:

* Render
* Railway
* Docker
* Vercel (via serverless adaptation)
* AWS / GCP / Azure

Adjust `PORT` + CORS config before deployment.

---

## **📘 Tech Stack Summary**

| Tech        | Description           |
| ----------- | --------------------- |
| Node.js     | Runtime environment   |
| Express 5   | Web server framework  |
| TypeScript  | Strong typing         |
| Mongoose    | MongoDB ODM           |
| tsx         | Zero-config TS runner |
| Morgan      | Logging               |
| Helmet      | Security hardening    |
| BcryptJS    | Password hashing      |
| Compression | GZIP responses        |
| Dotenv      | Environment handling  |

---

## **🙋 Troubleshooting**

### **MongoDB not connecting?**

* Ensure MongoDB is running:

  ```bash
  sudo service mongod start
  ```
* Check network rules for external DBs
* Verify `MONGODB_URI` formatting

### **TypeScript errors?**

* Run:

  ```bash
  tsc --noEmit
  ```

---

## **📄 License**

MIT License — free to use for personal or commercial projects.

---

## **💡 Want to extend this template?**

Recommended next steps:

* Add authentication (JWT + refresh tokens)
* Add role/permission management
* Add file uploads (Multer + Cloudinary/S3)
* Add redis caching layer
* Add unit tests using Jest
