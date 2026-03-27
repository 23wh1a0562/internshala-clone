import Link from "next/link";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Book,
  Clock,
  DollarSign,
  ExternalLink,
  MapPin,
  X,
} from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { selectuser } from "@/Feature/Userslice";

const Index = () => {
  const router = useRouter();
  const { id } = router.query;

  const user = useSelector(selectuser);

  const [jobdata, setjob] = useState<any>(null);
  const [availability, setAvailability] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");

 useEffect(() => {
  if (!router.isReady) return;

  const jobId = router.query.id;

  if (!jobId || typeof jobId !== "string") return;

  const fetchdata = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/jobs/${jobId}`
      );
      setjob(res.data);
    } catch (error) {
      console.log("Error fetching job:", error);
    }
  };

  fetchdata();
}, [router.isReady]);
  if (!jobdata) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const handlesubmitapplication = async () => {
    if (!coverLetter.trim()) {
      toast.error("Please write a cover letter");
      return;
    }

    if (!availability) {
      toast.error("Please select your availability");
      return;
    }

    try {
      const applicationdata = {
        category: jobdata.category,
        company: jobdata.company,
        coverLetter,
        user,
        Application: id,
        availability,
      };

      await axios.post(
        "http://localhost:5000/api/application",
        applicationdata
      );

      toast.success("Application submitted successfully");
      router.push("/job");
    } catch (error) {
      console.error(error);
      toast.error("Failed to submit application");
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">

        {/* Header */}
        <div className="p-6 border-b">
          <div className="flex items-center space-x-2 text-blue-600 mb-4">
            <ArrowUpRight className="h-5 w-5" />
            <span className="font-medium">Actively Hiring</span>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {jobdata.title}
          </h1>

          <p className="text-lg text-gray-600 mb-4">
            {jobdata.company}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            <div className="flex items-center space-x-2 text-gray-600">
              <MapPin className="h-5 w-5" />
              <span>{jobdata.location}</span>
            </div>

            <div className="flex items-center space-x-2 text-gray-600">
              <DollarSign className="h-5 w-5" />
              <span>CTC {jobdata.CTC}</span>
            </div>

            <div className="flex items-center space-x-2 text-gray-600">
              <Book className="h-5 w-5" />
              <span>{jobdata.category}</span>
            </div>

          </div>

          <div className="mt-4 flex items-center space-x-2">
            <Clock className="h-4 w-4 text-green-500" />
            <span className="text-green-500 text-sm">
              Posted recently
            </span>
          </div>
        </div>

        {/* Company Section */}
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            About {jobdata.company}
          </h2>

          <div className="flex items-center space-x-2 mb-4">
            <a
              href="#"
              className="text-blue-600 hover:text-blue-700 flex items-center space-x-1"
            >
              <span>Visit company website</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>

          <p className="text-gray-600">{jobdata.aboutCompany}</p>
        </div>

        {/* Job Details */}
        <div className="p-6 border-b">

          <h2 className="text-xl font-bold text-gray-900 mb-4">
            About the Job
          </h2>

          <p className="text-gray-600 mb-6">
            {jobdata.aboutJob}
          </p>

          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Who can apply
          </h3>

          <p className="text-gray-600 mb-6">
            {jobdata.whoCanApply}
          </p>

          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Perks
          </h3>

          <p className="text-gray-600 mb-6">
            {jobdata.perks}
          </p>

          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Additional Information
          </h3>

          <p className="text-gray-600">
            {jobdata.AdditionalInfo}
          </p>

        </div>

        {/* Apply Button */}
        <div className="p-6 flex justify-center">
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700"
          >
            Apply Now
          </button>
        </div>

      </div>

      {/* Apply Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">

          <div className="bg-white rounded-lg max-w-2xl w-full mx-4">

            <div className="p-6 border-b flex justify-between items-center">
              <h2 className="text-2xl font-bold">
                Apply to {jobdata.company}
              </h2>

              <button onClick={() => setIsModalOpen(false)}>
                <X />
              </button>
            </div>

            <div className="p-6 space-y-6">

              <textarea
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                className="w-full h-32 border p-3 rounded-lg text-black"
                placeholder="Write your cover letter..."
              />

              <div className="space-y-2">
                {[
                  "Yes, I am available to join immediately",
                  "No, I am currently on notice period",
                  "No, I will have to serve notice period",
                ].map((option) => (
                  <label key={option} className="flex items-center space-x-2">
                    <input
                      type="radio"
                      value={option}
                      checked={availability === option}
                      onChange={(e) => setAvailability(e.target.value)}
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </div>

              <div className="flex justify-end">
                {user ? (
                  <button
                    onClick={handlesubmitapplication}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg"
                  >
                    Submit Application
                  </button>
                ) : (
                  <Link
                    href="/"
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg"
                  >
                    Sign up to apply
                  </Link>
                )}
              </div>

            </div>

          </div>

        </div>
      )}
    </div>
  );
};

export default Index;