import React, { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/router";

const Search = () => {

  const router = useRouter();

  const [internships, setInternships] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);

  const q = typeof router.query.q === "string" ? router.query.q : "";

  useEffect(() => {

    if (!q) return;

    const fetchData = async () => {

      try {

        const [internRes, jobRes] = await Promise.all([
          axios.get("http://localhost:5000/api/internships"),
          axios.get("http://localhost:5000/api/jobs"),
        ]);

        const keyword = q.toLowerCase();

        const filteredInternships = internRes.data.filter((item: any) =>
          item.title.toLowerCase().includes(keyword) ||
          item.company.toLowerCase().includes(keyword)
        );

        const filteredJobs = jobRes.data.filter((item: any) =>
          item.title.toLowerCase().includes(keyword) ||
          item.company.toLowerCase().includes(keyword)
        );

        setInternships(filteredInternships);
        setJobs(filteredJobs);

      } catch (error) {
        console.log(error);
      }

    };

    fetchData();

  }, [q]);

  return (
    <div className="max-w-6xl mx-auto py-10">

      <h1 className="text-2xl font-bold mb-6">
        Search results for "{q}"
      </h1>

      <h2 className="text-xl font-semibold mb-4">Internships</h2>

      {internships.map((item: any) => (
        <div key={item._id} className="border p-4 mb-3 rounded">
          {item.title} - {item.company}
        </div>
      ))}

      <h2 className="text-xl font-semibold mt-8 mb-4">Jobs</h2>

      {jobs.map((item: any) => (
        <div key={item._id} className="border p-4 mb-3 rounded">
          {item.title} - {item.company}
        </div>
      ))}

    </div>
  );
};

export default Search;