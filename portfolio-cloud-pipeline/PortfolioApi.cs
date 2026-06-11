using System;
using System.IO;
using System.Net;
using System.Threading.Tasks;
using Microsoft.Azure.Functions.Worker;
using Microsoft.Azure.Functions.Worker.Http;
using Microsoft.Data.SqlClient;
using System.Text.Json;

namespace Portfolio.Backend
{
    public class PortfolioApi
    {
        private static readonly string? SqlConnectionString = Environment.GetEnvironmentVariable("SqlConnectionString");

        // 1. ENDPOINT: Track and Return Visitor Count
        [Function("GetVisitorCount")]
        public async Task<HttpResponseData> GetVisitorCount(
            [HttpTrigger(AuthorizationLevel.Anonymous, "get", "post")] HttpRequestData req)
        {
            var response = req.CreateResponse(HttpStatusCode.OK);
            response.Headers.Add("Content-Type", "application/json");

            int currentViews = 0;

            if (string.IsNullOrEmpty(SqlConnectionString))
            {
                response.StatusCode = HttpStatusCode.InternalServerError;
                await response.WriteStringAsync("Database connection string missing.");
                return response;
            }

            using (SqlConnection conn = new SqlConnection(SqlConnectionString))
            {
                await conn.OpenAsync();
                
                string updateQuery = "UPDATE VisitorCount SET Views = Views + 1 WHERE PageName = 'Home';";
                using (SqlCommand updateCmd = new SqlCommand(updateQuery, conn))
                {
                    await updateCmd.ExecuteNonQueryAsync();
                }

                string selectQuery = "SELECT Views FROM VisitorCount WHERE PageName = 'Home';";
                using (SqlCommand selectCmd = new SqlCommand(selectQuery, conn))
                {
                    var scalarResult = await selectCmd.ExecuteScalarAsync();
                    if (scalarResult != null && scalarResult != DBNull.Value)
                    {
                        currentViews = Convert.ToInt32(scalarResult);
                    }
                }
            }

            var result = new { views = currentViews };
            await response.WriteStringAsync(JsonSerializer.Serialize(result));
            return response;
        }

        // 2. ENDPOINT: Submit Contact Form Message
        [Function("SubmitContactForm")]
        public async Task<HttpResponseData> SubmitContactForm(
            [HttpTrigger(AuthorizationLevel.Anonymous, "post")] HttpRequestData req)
        {
            var response = req.CreateResponse();
            string requestBody = await new StreamReader(req.Body).ReadToEndAsync();
            
            try 
            {
                var data = JsonSerializer.Deserialize<ContactSubmission>(requestBody, new JsonSerializerOptions { PropertyNameCaseInsensitive = true });

                if (string.IsNullOrEmpty(data?.Name) || string.IsNullOrEmpty(data?.Email) || string.IsNullOrEmpty(data?.Message))
                {
                    response.StatusCode = HttpStatusCode.BadRequest;
                    await response.WriteStringAsync("Missing required fields.");
                    return response;
                }

                if (string.IsNullOrEmpty(SqlConnectionString))
                {
                    response.StatusCode = HttpStatusCode.InternalServerError;
                    await response.WriteStringAsync("Database connection string missing.");
                    return response;
                }

                using (SqlConnection conn = new SqlConnection(SqlConnectionString))
                {
                    await conn.OpenAsync();
                    string insertQuery = @"INSERT INTO ContactMessages (Name, Email, MessageText, SubmissionDate) 
                                           VALUES (@Name, @Email, @Message, GETDATE());";

                    using (SqlCommand cmd = new SqlCommand(insertQuery, conn))
                    {
                        cmd.Parameters.AddWithValue("@Name", data.Name);
                        cmd.Parameters.AddWithValue("@Email", data.Email);
                        cmd.Parameters.AddWithValue("@Message", data.Message);

                        await cmd.ExecuteNonQueryAsync();
                    }
                }

                response.StatusCode = HttpStatusCode.OK;
                await response.WriteStringAsync(JsonSerializer.Serialize(new { success = true, message = "Message saved successfully!" }));
            }
            catch (Exception ex)
            {
                response.StatusCode = HttpStatusCode.InternalServerError;
                await response.WriteStringAsync($"Error: {ex.Message}");
            }

            return response;
        }
    }

    public class ContactSubmission
    {
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
    }
}