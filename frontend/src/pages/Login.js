import { Button, Col, Card, Row, Container } from "react-bootstrap";
import Form from "react-bootstrap/Form";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../config";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      alert("Please fill all the details");
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Login failed");
      }
      localStorage.clear();
      localStorage.setItem("token", data.token);
      localStorage.setItem("username", data.username);
      console.log("backend reply", data);
      navigate("/feed");
    } catch (error) {
      console.error("login error:", error);
      alert("Server error");
    }
  };

  return (
    <div>
      <Container className="d-flex justify-content-center align-items-center vh-100 bg-light">
        <Row className="w-100">
          <Col md={6} lg={4} className="mx-auto">
            <Card className="p-4 shadow-lg rounded-4 border-0">
              <h3 className="text-center mb-4">LogIn</h3>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3" controlId="loginEmail">
                  <Form.Label>Email address</Form.Label>
                  <Form.Control
                    type="email"
                    placeholder="Enter email"
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </Form.Group>

                <Form.Group className="mb-3" controlId="loginPassword">
                  <Form.Label>Password</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="Password"
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </Form.Group>

                <div className="d-grid">
                  <Button variant="primary" type="submit">
                    Login
                  </Button>
                </div>
              </Form>
              <p className="text-center mt-3 mb-0">
                Don’t have an account?{" "}
                <span
                  style={{
                    color: "#0d6efd",
                    cursor: "pointer",
                    textDecoration: "underline",
                  }}
                  onClick={() => navigate("/signUp")}
                >
                  Sign Up
                </span>
              </p>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}

export default Login;
