import { useState } from "react";
import { Modal, Button, Form, Image } from "react-bootstrap";
import API_BASE_URL from "../config";

function ProfilePicUploaderModal({ show, onClose, currentUser, onUpload }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem("token");

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const handleUpload = async () => {
    if (!file) return alert("Please select an image first");
    setLoading(true);

    const formData = new FormData();
    formData.append("profilePic", file);

    try {
      const res = await fetch(`${API_BASE_URL}/upload/profile-pic`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await res.json();
      if (data.success) {
        onUpload(data.profilePic);
        alert("Profile picture updated!");
        onClose();
      } else {
        alert("Upload failed");
      }
    } catch (err) {
      console.error(err);
      alert("Error uploading file");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Update Profile Picture</Modal.Title>
      </Modal.Header>
      <Modal.Body className="text-center">
        <Image
          src={
            preview ||
            (currentUser?.profilePic
              ? `${API_BASE_URL}${currentUser.profilePic}`
              : `https://ui-avatars.com/api/?name=${currentUser.username}&background=random`)
          }
          roundedCircle
          className="border border-3 mb-3"
          style={{ width: "120px", height: "120px", objectFit: "cover" }}
        />
        <Form.Group controlId="formFile" className="mb-3">
          <Form.Label>Select new picture</Form.Label>
          <Form.Control type="file" accept="image/*" onChange={handleFileChange} />
        </Form.Group>

        <Button
          variant="primary"
          onClick={handleUpload}
          disabled={loading}
          className="w-100"
        >
          {loading ? "Uploading..." : "Upload"}
        </Button>
      </Modal.Body>
    </Modal>
  );
}

export default ProfilePicUploaderModal;
