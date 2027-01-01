/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost
*文件名：GlobalUsings
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/5
*描述：WebHost 项目级全局 using（沿用 LubanAgentCore 的依赖口径）
*
*****************************************************************************/

global using LuBan.AIAgent.Abstractions;
global using LuBan.AIAgent.Configuration;
global using LuBan.AIAgent.Configuration.Providers;
global using LuBan.AIAgent.Defaults;
global using LuBan.AIAgent.Errors;
global using LuBan.AIAgent.Hosting;
global using LuBan.AIAgent.Hosting.Commands;
global using LuBan.AIAgent.Orchestration;
global using LuBan.AIAgent.Plugins.Security;
global using LuBan.AIAgent.Protocol;
global using LuBan.AIAgent.Sessions;
global using LuBan.AIAgent.Tools.Git;
global using LuBan.AIAgent.Tools.Todo;
global using LuBan.Common;
global using LuBan.Common.Data;
global using LuBan.Common.IO;
global using LuBan.DI;

global using LubanAgentCore.Auxiliary;
global using LubanAgentCore.Client;
global using LubanAgentCore.Configuration;
global using LubanAgentCore.Connectors.AliyunDevOps;
global using LubanAgentCore.Entities;
global using LubanAgentCore.Hosting;
global using LubanAgentCore.Infrastructure;
global using LubanAgentCore.Infrastructure.Settings;
global using LubanAgentCore.Models;
global using LubanAgentCore.PetSocial;
global using LubanAgentCore.Plugins;
global using LubanAgentCore.Protocol;
global using LubanAgentCore.Protocol.Dtos;
global using LubanAgentCore.Protocol.Events;
global using LubanAgentCore.Repositories;
global using LubanAgentCore.Retrieval;
global using LubanAgentCore.Runtime;
global using LubanAgentCore.Security;
global using LubanAgentCore.Services;
global using LubanAgentCore.Services.Agents;
global using LubanAgentCore.Services.Management;
global using LubanAgentCore.Services.Schedules;
global using LubanAgentCore.Services.Management.Models;
global using LubanAgentCore.Tools.VisualCompanion;
global using LubanAgentCore.Utils;

global using LubanAgentWebHost.Hosting;
global using LubanAgentWebHost.I18n;
global using LubanAgentWebHost.Models;
global using LubanAgentWebHost.Services;
global using LubanAgentWebHost.Services.Board;
global using LubanAgentWebHost.Services.Init;
global using LubanAgentWebHost.Services.Market;
global using LubanAgentWebHost.Services.Prd;
global using LubanAgentWebHost.Services.TaskDetail;

global using Microsoft.Extensions.AI;
global using Microsoft.Extensions.Configuration;
global using Microsoft.Extensions.DependencyInjection;
global using Microsoft.Extensions.Options;

global using SAEA.Http;
global using SAEA.Http.Base;
global using SAEA.Http.Model;
global using SAEA.MVC.Attributes;
global using SAEA.MVC.Controllers;
global using SAEA.MVC.Hosting;
global using SAEA.MVC.Results;
global using SAEA.Sockets.Pipeline;

global using SkiaSharp;

global using System.Collections.Concurrent;
global using System.ComponentModel;
global using System.Diagnostics;
global using System.Globalization;
global using System.Net;
global using System.Net.NetworkInformation;
global using System.Reflection;
global using System.Runtime.CompilerServices;
global using System.Runtime.InteropServices;
global using System.Security;
global using System.Security.Cryptography;
global using System.Text;
global using System.Text.Json;
global using System.Text.Json.Nodes;
global using System.Text.Json.Serialization;
global using System.Text.RegularExpressions;
global using System.Threading.Channels;
