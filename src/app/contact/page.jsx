"use client";
import { useState } from "react";
import Swal from "sweetalert2";
import {
  Box,
  Button,
  TextField,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Typography,
} from "@mui/material";

const ContactForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    interest: "",
    message: "",
  });

  const interests = [
    "Engagement Rings",
    "Necklaces",
    "Earrings",
    "Custom Design",
    "Other",
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log(formData);
    setFormData({
      name: "",
      email: "",
      phone: "",
      interest: "",
      message: "",
    });
    Swal.fire({
      icon: "success",
      title: "success",
      text: "Your inquiry has been sent!",
    });
  };

  return (
    <Box
      component="section"
      sx={{
        maxWidth: 600,
        mx: "auto",
        p: 3,
        borderRadius: 2,
      }}
    >
      <Typography variant="h4" gutterBottom>
        Contact Us
      </Typography>
      <Typography variant="body1" gutterBottom>
        We'd love to help you find the perfect piece.
      </Typography>
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{ display: "flex", flexDirection: "column", gap: 2 }}
      >
        <TextField
          label="Name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Your full name"
          required
          fullWidth
        />

        <TextField
          label="Email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="you@example.com"
          required
          fullWidth
          type="email"
        />

        <TextField
          label="Phone"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          placeholder="Mobile number"
          fullWidth
          type="tel"
          required
        />

        <FormControl required fullWidth>
          <InputLabel id="interest-label">I'm Interested In</InputLabel>
          <Select
            labelId="interest-label"
            id="interest"
            name="interest"
            value={formData.interest}
            onChange={handleChange}
            required
            label="I'm Interested In"
          >
            <MenuItem value="">
              <em>Select an option</em>
            </MenuItem>
            {interests.map((item, idx) => (
              <MenuItem key={idx} value={item}>
                {item}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <TextField
          label="Message"
          name="message"
          value={formData.message}
          onChange={handleChange}
          placeholder="Tell us what you're looking for..."
          multiline
          rows={4}
          required
          fullWidth
        />

        <Button type="submit" variant="contained">
          Send Inquiry
        </Button>
      </Box>
    </Box>
  );
};

export default ContactForm;
