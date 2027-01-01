using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;

namespace ITI_SYSTEM.Controllers;

// Shared by all controllers: who is signed in
public abstract class ApiControllerBase : ControllerBase
{
    protected int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    protected string Role => User.FindFirstValue(ClaimTypes.Role)!;
}
