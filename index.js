/**
 * Car Doctor Express & MongoDB REST API Server.
 */
const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
require("dotenv").config();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

const app = express();
const port = process.env.PORT || 5000;

//middleware
app.use(
  cors({
    origin: [process.env.CLIENT_URL || "http://localhost:5173"].filter(Boolean),
    credentials: true,
  })
);
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());


//middleware
// const logger = async (req,res,next)=>{
//   console.log('called', req.host, req.originalUrl);
// }
const tokenVerify = async (req, res, next) => {
  const token = req.cookies?.token;
  if (!token) {
    return res.status(401).send({ message: "Unauthorized access" });
  }
  jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).send({ message: "Unauthorized access" });
    }
    req.user = decoded;
    next();
  });
};
if (!process.env.DB_USER || !process.env.DB_PASS || !process.env.ACCESS_TOKEN_SECRET) {
  console.warn("Warning: DB_USER, DB_PASS, or ACCESS_TOKEN_SECRET environment variable is missing.");
}
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.rbychrh.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    const serviceCollection = client.db("Car-Doctor").collection("Services");
    const bookingCollection = client.db("Car-Doctor").collection("booking");

    //Auth Related API
    app.post('/jwt', async (req, res) => {
      const user = req.body;
      if (!user || !user.email) {
        return res.status(400).send({ message: 'User email is required' });
      }
      const token = jwt.sign({ email: user.email }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '1h' });
      res
        .cookie('token', token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
        })
        .send({ success: true });
    });
    app.post('/Logout', async(req,res)=>{
      res.clearCookie('token', {
        maxAge: 0,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
      })
      .send({ success: true })
    })

    //Car-Doctor related API
    app.get("/Services", async (req, res) => {
      try {
        const result = await serviceCollection.find().toArray();
        res.send(result);
      } catch (error) {
        res.status(500).send({ message: "Failed to fetch services" });
      }
    });

    app.get("/Services/:id", async (req, res) => {
      const id = req.params.id;
      if (!ObjectId.isValid(id)) {
        return res.status(400).send({ message: "Invalid service id" });
      }
      try {
        const query = { _id: new ObjectId(id) };
        const options = { projection: { title: 1, price: 1, img: 1 } };
        const result = await serviceCollection.findOne(query, options);
        if (!result) {
          return res.status(404).send({ message: "Service not found" });
        }
        res.send(result);
      } catch (error) {
        res.status(500).send({ message: "Failed to load service" });
      }
    });


    app.get("/Booking", tokenVerify, async (req, res) => {
      if (req.query.email !== req.user.email) {
        return res.status(403).send({ message: "forbidden access" });
      }
      try {
        const query = req.query?.email ? { customerEmail: req.query.email } : {};
        const result = await bookingCollection.find(query).toArray();
        res.send(result);
      } catch (error) {
        res.status(500).send({ message: "Failed to load bookings" });
      }
    });

    app.post("/Booking", async (req, res) => {
      const bookingInfo = req.body;
      if (!bookingInfo || !bookingInfo.customerEmail || !bookingInfo.serviceName) {
        return res.status(400).send({ message: "customerEmail and serviceName are required" });
      }
      try {
        const result = await bookingCollection.insertOne(bookingInfo);
        res.send(result);
      } catch (error) {
        res.status(500).send({ message: "Failed to create booking" });
      }
    });

    app.patch("/Booking/:id", async (req, res) => {
      const id = req.params.id;
      if (!ObjectId.isValid(id)) {
        return res.status(400).send({ message: "Invalid booking id" });
      }
      const { status } = req.body || {};
      if (!status) {
        return res.status(400).send({ message: "Booking status is required" });
      }
      try {
        const result = await bookingCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: { status: String(status) } }
        );
        res.send(result);
      } catch (error) {
        res.status(500).send({ message: "Failed to update booking" });
      }
    });

    app.delete("/Booking/:id", async (req, res) => {
      const id = req.params.id;
      if (!ObjectId.isValid(id)) {
        return res.status(400).send({ message: "Invalid booking id" });
      }
      try {
        const result = await bookingCollection.deleteOne({ _id: new ObjectId(id) });
        res.send(result);
      } catch (error) {
        res.status(500).send({ message: "Failed to delete booking" });
      }
    });

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/health", (req, res) => {
  res.send({ status: "ok", service: "car-doctor-server" });
});

app.get("/", (req, res) => {
  res.send("Doctor-server is running");
});

app.listen(port, () => {
  console.log(`Car-Doctor server is running on port: ${port}`);
});
